# Copyright (c) 2023-present Plane Software, Inc. and contributors
# SPDX-License-Identifier: AGPL-3.0-only
# See the LICENSE file for details.

# Python imports
import logging
import uuid

# Django imports
from django.db import IntegrityError, transaction
from django.db.models import Prefetch, Q

# Third party modules
from rest_framework import status
from rest_framework.response import Response

# Module imports
from plane.app.permissions import is_super_admin
from plane.app.views.base import BaseAPIView
from plane.db.models import Profile, User, Workspace, WorkspaceMember
from plane.utils.cache import invalidate_cache_directly


logger = logging.getLogger("plane")

VALID_WORKSPACE_ROLES = (5, 15, 20)
MAX_AVAILABLE_USERS = 200
MAX_BATCH_ADD_SIZE = 100


def _check_workspace_admin_or_super(user, workspace):
    """Return (is_allowed, is_super) for target workspace membership management."""
    is_authenticated = bool(user and not getattr(user, "is_anonymous", True))
    if not is_authenticated:
        return False, False

    if is_super_admin(user):
        return True, True

    is_ws_admin = WorkspaceMember.objects.filter(
        workspace=workspace,
        member=user,
        role=20,
        is_active=True,
    ).exists()
    return is_ws_admin, False


def get_eligible_source_workspaces(user, target_workspace, is_super: bool):
    """
    PA 1 authorization boundary:
    - SuperAdmin can browse/attach accounts from all other active workspaces.
    - Workspace Admin can only browse/attach accounts from other workspaces
      where they are also an active Workspace Admin (role=20).
    """
    base_qs = Workspace.objects.exclude(id=target_workspace.id).order_by("name")
    if is_super:
        return base_qs

    return base_qs.filter(
        workspace_member__member=user,
        workspace_member__role=20,
        workspace_member__is_active=True,
        workspace_member__deleted_at__isnull=True,
    ).distinct()


def get_eligible_cross_workspace_users(
    eligible_workspaces,
    target_workspace,
    source_workspace_id=None,
    search=None,
):
    """
    Return active non-bot users who belong to at least one eligible source
    workspace and are not currently active members of target_workspace.
    """
    source_qs = (
        eligible_workspaces.filter(id=source_workspace_id)
        if source_workspace_id is not None
        else eligible_workspaces
    )

    active_target_user_ids = WorkspaceMember.objects.filter(
        workspace=target_workspace,
        is_active=True,
    ).values_list("member_id", flat=True)

    users_qs = (
        User.objects.filter(
            is_active=True,
            is_bot=False,
            member_workspace__workspace__in=source_qs,
            member_workspace__is_active=True,
            member_workspace__deleted_at__isnull=True,
            member_workspace__workspace__deleted_at__isnull=True,
        )
        .exclude(id__in=active_target_user_ids)
        .distinct()
    )

    if search is not None:
        search_term = str(search).strip()
        if search_term:
            users_qs = users_qs.filter(
                Q(display_name__icontains=search_term)
                | Q(username__icontains=search_term)
                | Q(email__icontains=search_term)
                | Q(first_name__icontains=search_term)
                | Q(last_name__icontains=search_term)
            )

    return users_qs.order_by("display_name", "username")


class WorkspaceAvailableUsersEndpoint(BaseAPIView):
    """
    List active non-bot accounts from other eligible workspaces that can be
    directly attached to the target workspace under PA 1 authorization scope.
    """

    use_read_replica = True

    def get(self, request, slug):
        try:
            workspace = Workspace.objects.get(slug=slug)
        except Workspace.DoesNotExist:
            return Response(
                {"error": "Không gian làm việc không tồn tại."},
                status=status.HTTP_404_NOT_FOUND,
            )

        is_allowed, is_super = _check_workspace_admin_or_super(request.user, workspace)
        if not is_allowed:
            return Response(
                {"error": "Bạn không có quyền xem danh sách tài khoản từ đơn vị khác."},
                status=status.HTTP_403_FORBIDDEN,
            )

        eligible_workspaces = get_eligible_source_workspaces(request.user, workspace, is_super)

        raw_source_ws_id = request.GET.get("source_workspace_id")
        parsed_source_ws_id = None
        if raw_source_ws_id is not None and str(raw_source_ws_id).strip():
            try:
                parsed_source_ws_id = uuid.UUID(str(raw_source_ws_id).strip())
            except (ValueError, TypeError):
                return Response(
                    {"error": "Mã đơn vị nguồn không hợp lệ."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if not eligible_workspaces.filter(id=parsed_source_ws_id).exists():
                return Response(
                    {"error": "Bạn không có quyền xem tài khoản của đơn vị nguồn này."},
                    status=status.HTTP_403_FORBIDDEN,
                )

        search = request.GET.get("search")

        eligible_memberships_prefetch = Prefetch(
            "member_workspace",
            queryset=WorkspaceMember.objects.filter(
                workspace__in=eligible_workspaces,
                is_active=True,
            )
            .select_related("workspace")
            .order_by("workspace__name"),
            to_attr="eligible_memberships",
        )

        users_qs = (
            get_eligible_cross_workspace_users(
                eligible_workspaces=eligible_workspaces,
                target_workspace=workspace,
                source_workspace_id=parsed_source_ws_id,
                search=search,
            )
            .select_related("avatar_asset")
            .prefetch_related(eligible_memberships_prefetch)[:MAX_AVAILABLE_USERS]
        )

        source_workspaces_data = [
            {
                "id": str(ws.id),
                "name": ws.name,
                "slug": ws.slug,
            }
            for ws in eligible_workspaces
        ]

        users_data = [
            {
                "id": str(user.id),
                "username": user.username,
                "display_name": user.display_name,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "email": user.email,
                "avatar_url": user.avatar_url,
                "workspaces": [
                    {
                        "id": str(membership.workspace.id),
                        "name": membership.workspace.name,
                        "slug": membership.workspace.slug,
                        "role": membership.role,
                    }
                    for membership in getattr(user, "eligible_memberships", [])
                ],
            }
            for user in users_qs
        ]

        return Response(
            {
                "source_workspaces": source_workspaces_data,
                "users": users_data,
            },
            status=status.HTTP_200_OK,
        )


class WorkspaceAddExistingMembersEndpoint(BaseAPIView):
    """
    Directly attach one or more existing accounts from eligible source workspaces
    into the target workspace without email confirmation or credential reset.
    """

    def post(self, request, slug):
        try:
            workspace = Workspace.objects.get(slug=slug)
        except Workspace.DoesNotExist:
            return Response(
                {"error": "Không gian làm việc không tồn tại."},
                status=status.HTTP_404_NOT_FOUND,
            )

        is_allowed, is_super = _check_workspace_admin_or_super(request.user, workspace)
        if not is_allowed:
            return Response(
                {"error": "Bạn không có quyền thêm thành viên từ đơn vị khác vào đơn vị này."},
                status=status.HTTP_403_FORBIDDEN,
            )

        data = request.data
        if data is None:
            data = {}
        if not isinstance(data, dict):
            return Response(
                {"error": "Dữ liệu yêu cầu không hợp lệ."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        raw_members = data.get("members")
        if raw_members is None and data.get("user_id") is not None:
            raw_members = [{"user_id": data.get("user_id"), "role": data.get("role", 15)}]

        if not isinstance(raw_members, list) or len(raw_members) == 0:
            return Response(
                {"error": "Vui lòng chọn ít nhất một tài khoản để thêm vào đơn vị."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if len(raw_members) > MAX_BATCH_ADD_SIZE:
            return Response(
                {"error": f"Chỉ có thể thêm tối đa {MAX_BATCH_ADD_SIZE} tài khoản trong một lần thao tác."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Parse, validate, and deduplicate requested members while preserving order
        parsed_entries = []
        seen_user_ids = set()
        for entry in raw_members:
            if not isinstance(entry, dict):
                return Response(
                    {"error": "Dữ liệu danh sách thành viên không hợp lệ."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            raw_user_id = entry.get("user_id")
            if not raw_user_id:
                return Response(
                    {"error": "Thiếu mã tài khoản (user_id)."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            try:
                parsed_uid = uuid.UUID(str(raw_user_id).strip())
            except (ValueError, TypeError):
                return Response(
                    {"error": "Mã tài khoản không hợp lệ."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            raw_role = entry.get("role", 15)
            if raw_role is None:
                role = 15
            else:
                try:
                    role = int(raw_role)
                except (ValueError, TypeError):
                    return Response(
                        {"error": "Vai trò không gian làm việc không hợp lệ."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

            if role not in VALID_WORKSPACE_ROLES:
                return Response(
                    {"error": "Vai trò không gian làm việc không hợp lệ (chấp nhận: 5, 15, 20)."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            uid_str = str(parsed_uid)
            if uid_str in seen_user_ids:
                continue
            seen_user_ids.add(uid_str)
            parsed_entries.append((parsed_uid, uid_str, role))

        requested_uuids = [item[0] for item in parsed_entries]

        # Reject if any requested user is already an active member of target workspace
        already_active_ids = set(
            str(mid)
            for mid in WorkspaceMember.objects.filter(
                workspace=workspace,
                member_id__in=requested_uuids,
                is_active=True,
            ).values_list("member_id", flat=True)
        )
        if already_active_ids:
            return Response(
                {"error": "Một số tài khoản đã là thành viên đang hoạt động của đơn vị này."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Enforce PA 1 eligibility on every requested user_id without leaking
        # user-existence information across unauthorized workspaces.
        eligible_workspaces = get_eligible_source_workspaces(request.user, workspace, is_super)
        eligible_users = get_eligible_cross_workspace_users(
            eligible_workspaces=eligible_workspaces,
            target_workspace=workspace,
        ).filter(id__in=requested_uuids)
        eligible_users_map = {str(u.id): u for u in eligible_users}

        missing_ids = [uid_str for _, uid_str, _ in parsed_entries if uid_str not in eligible_users_map]
        if missing_ids:
            if not is_super:
                return Response(
                    {"error": "Bạn không có quyền thêm tài khoản ngoài phạm vi quản trị của mình."},
                    status=status.HTTP_403_FORBIDDEN,
                )
            return Response(
                {"error": "Tài khoản không tồn tại, không còn hoạt động hoặc chưa thuộc đơn vị nguồn nào khác."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        added_results = []
        try:
            with transaction.atomic():
                inactive_memberships = {
                    str(wm.member_id): wm
                    for wm in WorkspaceMember.objects.select_for_update()
                    .filter(
                        workspace=workspace,
                        member_id__in=requested_uuids,
                        is_active=False,
                    )
                    .order_by("id")
                }

                for _, uid_str, role in parsed_entries:
                    user = eligible_users_map[uid_str]
                    Profile.objects.get_or_create(user=user)

                    if uid_str in inactive_memberships:
                        wm = inactive_memberships[uid_str]
                        wm.is_active = True
                        wm.role = role
                        wm.save(update_fields=["is_active", "role", "updated_at", "updated_by"])
                        reactivated = True
                    else:
                        WorkspaceMember.objects.create(
                            workspace=workspace,
                            member=user,
                            role=role,
                            is_active=True,
                        )
                        reactivated = False

                    added_results.append(
                        {
                            "id": str(user.id),
                            "username": user.username,
                            "display_name": user.display_name,
                            "email": user.email,
                            "role": role,
                            "reactivated": reactivated,
                        }
                    )
        except IntegrityError:
            return Response(
                {"error": "Không thể thêm thành viên do xung đột dữ liệu. Vui lòng thử lại."},
                status=status.HTTP_409_CONFLICT,
            )

        for cache_path in (
            f"/api/workspaces/{slug}/members/",
            "/api/users/me/workspaces/",
        ):
            try:
                invalidate_cache_directly(
                    path=cache_path,
                    multiple=True,
                    user=False,
                )
            except Exception as exc:
                logger.warning("Cache invalidation failed for %s: %s", cache_path, exc)

        return Response(
            {
                "added": added_results,
                "count": len(added_results),
            },
            status=status.HTTP_201_CREATED,
        )
