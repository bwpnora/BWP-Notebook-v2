# Copyright (c) 2023-present Plane Software, Inc. and contributors
# SPDX-License-Identifier: AGPL-3.0-only
# See the LICENSE file for details.

import uuid
from unittest.mock import patch

import pytest
from django.db import IntegrityError
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient

from plane.db.models import Profile, User, Workspace, WorkspaceMember
from plane.license.models import Instance, InstanceAdmin

pytestmark = [pytest.mark.unit, pytest.mark.django_db]


def _create_user(username, email=None, display_name="", is_superuser=False, is_active=True, is_bot=False):
    user = User.objects.create(
        username=username,
        email=email,
        display_name=display_name or username,
        is_superuser=is_superuser,
        is_active=is_active,
        is_bot=is_bot,
    )
    user.set_password("StrongPass123!")
    user.save()
    Profile.objects.get_or_create(user=user)
    return user


def test_unauthenticated_caller_rejected():
    owner = _create_user("owner_anon", "owner_anon@bwp.com", is_superuser=True)
    ws = Workspace.objects.create(name="WS Anon", slug="ws-anon", owner=owner)

    client = APIClient()
    get_resp = client.get(f"/api/workspaces/{ws.slug}/members/available-users/")
    post_resp = client.post(
        f"/api/workspaces/{ws.slug}/members/add-existing/",
        {"members": [{"user_id": str(owner.id), "role": 15}]},
        format="json",
    )
    assert get_resp.status_code in (status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN)
    assert post_resp.status_code in (status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN)


def test_superadmin_lists_and_filters_available_users_across_all_other_workspaces():
    super_admin = _create_user("super_admin_1", "super1@bwp.com", "Super Admin", is_superuser=True)
    ws_target = Workspace.objects.create(name="Đơn vị Đích", slug="ws-target-1", owner=super_admin)
    ws_alpha = Workspace.objects.create(name="Đơn vị Alpha", slug="ws-alpha-1", owner=super_admin)
    ws_beta = Workspace.objects.create(name="Đơn vị Beta", slug="ws-beta-1", owner=super_admin)
    ws_deleted = Workspace.objects.create(name="Đơn vị Đã Xóa", slug="ws-deleted-1", owner=super_admin)

    WorkspaceMember.objects.create(workspace=ws_target, member=super_admin, role=20)
    WorkspaceMember.objects.create(workspace=ws_alpha, member=super_admin, role=20)
    WorkspaceMember.objects.create(workspace=ws_beta, member=super_admin, role=20)

    user_alpha = _create_user("nhan_vien_alpha", None, "Trần Văn Alpha")
    user_beta = _create_user("nhan_vien_beta", "beta@bwp.com", "Lê Thị Beta")
    user_deleted_ws_only = _create_user("nhan_vien_da_xoa", None, "Nhân Viên Đã Xóa")
    user_inactive_in_src = _create_user("nghi_viec_alpha", None, "Nghỉ Việc Alpha")
    user_already_in_target = _create_user("da_co_mat", None, "Đã Có Mặt")
    user_bot = _create_user("seed_bot", None, "Seed Bot", is_bot=True)
    user_disabled = _create_user("bi_khoa", None, "Tài Khoản Khóa", is_active=False)

    WorkspaceMember.objects.create(workspace=ws_alpha, member=user_alpha, role=15)
    WorkspaceMember.objects.create(workspace=ws_beta, member=user_beta, role=15)
    WorkspaceMember.objects.create(workspace=ws_deleted, member=user_deleted_ws_only, role=15)
    WorkspaceMember.objects.create(workspace=ws_alpha, member=user_inactive_in_src, role=15, is_active=False)
    WorkspaceMember.objects.create(workspace=ws_alpha, member=user_already_in_target, role=15)
    WorkspaceMember.objects.create(workspace=ws_target, member=user_already_in_target, role=15, is_active=True)
    WorkspaceMember.objects.create(workspace=ws_alpha, member=user_bot, role=15)
    WorkspaceMember.objects.create(workspace=ws_alpha, member=user_disabled, role=15)

    # Soft-delete ws_deleted
    Workspace.objects.filter(id=ws_deleted.id).update(deleted_at=timezone.now())

    client = APIClient()
    client.force_authenticate(user=super_admin)

    # Full list across all other active workspaces
    resp = client.get(f"/api/workspaces/{ws_target.slug}/members/available-users/")
    assert resp.status_code == status.HTTP_200_OK
    source_slugs = {ws["slug"] for ws in resp.data["source_workspaces"]}
    assert source_slugs == {"ws-alpha-1", "ws-beta-1"}
    returned_usernames = {u["username"] for u in resp.data["users"]}
    assert returned_usernames == {"nhan_vien_alpha", "nhan_vien_beta"}

    # Filter by source_workspace_id
    resp_alpha = client.get(
        f"/api/workspaces/{ws_target.slug}/members/available-users/",
        {"source_workspace_id": str(ws_alpha.id)},
    )
    assert resp_alpha.status_code == status.HTTP_200_OK
    assert [u["username"] for u in resp_alpha.data["users"]] == ["nhan_vien_alpha"]

    # Passing target workspace as source_workspace_id is rejected
    resp_self = client.get(
        f"/api/workspaces/{ws_target.slug}/members/available-users/",
        {"source_workspace_id": str(ws_target.id)},
    )
    assert resp_self.status_code == status.HTTP_403_FORBIDDEN

    # Search by email / display_name
    resp_search = client.get(
        f"/api/workspaces/{ws_target.slug}/members/available-users/",
        {"search": "beta@bwp.com"},
    )
    assert resp_search.status_code == status.HTTP_200_OK
    assert [u["username"] for u in resp_search.data["users"]] == ["nhan_vien_beta"]


def test_instance_admin_superadmin_without_target_membership_can_list_add_and_refresh():
    owner = _create_user("owner_inst", "owner_inst@bwp.com", is_superuser=True)
    inst_admin = _create_user("inst_admin_user", "instadmin@bwp.com", "Instance Admin")
    instance = Instance.objects.create(instance_name="BWP Test", instance_id=str(uuid.uuid4()), is_setup_done=True)
    InstanceAdmin.objects.create(instance=instance, user=inst_admin, role=20)

    ws_src = Workspace.objects.create(name="WS Src Inst", slug="ws-inst-src", owner=owner)
    ws_dst = Workspace.objects.create(name="WS Dst Inst", slug="ws-inst-dst", owner=owner)
    staff = _create_user("staff_inst", None, "Staff Inst")
    WorkspaceMember.objects.create(workspace=ws_src, member=staff, role=15)

    client = APIClient()
    client.force_authenticate(user=inst_admin)

    # InstanceAdmin has no WorkspaceMember row in ws_dst yet, but can list, add, and refresh /members/
    avail = client.get(f"/api/workspaces/{ws_dst.slug}/members/available-users/")
    assert avail.status_code == status.HTTP_200_OK
    assert [u["username"] for u in avail.data["users"]] == ["staff_inst"]

    add_resp = client.post(
        f"/api/workspaces/{ws_dst.slug}/members/add-existing/",
        {"user_id": str(staff.id), "role": 15},
        format="json",
    )
    assert add_resp.status_code == status.HTTP_201_CREATED

    members_resp = client.get(f"/api/workspaces/{ws_dst.slug}/members/")
    assert members_resp.status_code == status.HTTP_200_OK
    assert any(item["member"]["id"] == str(staff.id) for item in members_resp.data)


def test_workspace_admin_pa1_scope_sees_only_other_admin_workspaces_and_blocks_forged_posts():
    owner = _create_user("owner_pa1", "owner_pa1@bwp.com", "Owner", is_superuser=True)
    ws_admin = _create_user("ws_admin_pa1", "wsadmin@bwp.com", "WS Admin")

    ws_target = Workspace.objects.create(name="WS Target", slug="pa1-target", owner=owner)
    ws_shared_admin = Workspace.objects.create(name="WS Shared Admin", slug="pa1-admin", owner=owner)
    ws_member_only = Workspace.objects.create(name="WS Member Only", slug="pa1-member", owner=owner)
    ws_unrelated = Workspace.objects.create(name="WS Unrelated", slug="pa1-unrelated", owner=owner)

    # ws_admin is Admin in target & shared_admin, only Member in ws_member_only, absent in ws_unrelated
    WorkspaceMember.objects.create(workspace=ws_target, member=ws_admin, role=20)
    WorkspaceMember.objects.create(workspace=ws_shared_admin, member=ws_admin, role=20)
    WorkspaceMember.objects.create(workspace=ws_member_only, member=ws_admin, role=15)

    user_in_shared_and_member = _create_user("user_both", None, "User Both")
    user_in_member_only = _create_user("user_member_ws", None, "User Member WS")
    user_in_unrelated = _create_user("user_unrelated_ws", None, "User Unrelated WS")

    WorkspaceMember.objects.create(workspace=ws_shared_admin, member=user_in_shared_and_member, role=15)
    WorkspaceMember.objects.create(workspace=ws_member_only, member=user_in_shared_and_member, role=15)
    WorkspaceMember.objects.create(workspace=ws_member_only, member=user_in_member_only, role=15)
    WorkspaceMember.objects.create(workspace=ws_unrelated, member=user_in_unrelated, role=15)

    client = APIClient()
    client.force_authenticate(user=ws_admin)

    resp = client.get(f"/api/workspaces/{ws_target.slug}/members/available-users/")
    assert resp.status_code == status.HTTP_200_OK
    assert [ws["slug"] for ws in resp.data["source_workspaces"]] == ["pa1-admin"]

    returned_users = resp.data["users"]
    assert [u["username"] for u in returned_users] == ["user_both"]
    # Ensure workspace badges never leak ws_member_only
    assert [ws["slug"] for ws in returned_users[0]["workspaces"]] == ["pa1-admin"]

    # Explicit probing of unauthorized source_workspace_id is forbidden
    assert (
        client.get(
            f"/api/workspaces/{ws_target.slug}/members/available-users/",
            {"source_workspace_id": str(ws_member_only.id)},
        ).status_code
        == status.HTTP_403_FORBIDDEN
    )
    assert (
        client.get(
            f"/api/workspaces/{ws_target.slug}/members/available-users/",
            {"source_workspace_id": str(ws_unrelated.id)},
        ).status_code
        == status.HTTP_403_FORBIDDEN
    )

    # Forged POST targeting user in member-only workspace, unrelated workspace, or random UUID all return uniform 403
    for target_id in (str(user_in_member_only.id), str(user_in_unrelated.id), str(uuid.uuid4())):
        forged_post = client.post(
            f"/api/workspaces/{ws_target.slug}/members/add-existing/",
            {"members": [{"user_id": target_id, "role": 15}]},
            format="json",
        )
        assert forged_post.status_code == status.HTTP_403_FORBIDDEN

    # Mixed batch (1 valid + 1 unauthorized) is rejected atomically (neither added)
    mixed_post = client.post(
        f"/api/workspaces/{ws_target.slug}/members/add-existing/",
        {
            "members": [
                {"user_id": str(user_in_shared_and_member.id), "role": 15},
                {"user_id": str(user_in_member_only.id), "role": 15},
            ]
        },
        format="json",
    )
    assert mixed_post.status_code == status.HTTP_403_FORBIDDEN
    assert not WorkspaceMember.objects.filter(workspace=ws_target, member=user_in_shared_and_member).exists()

    # Valid POST with duplicate user_id entries deduplicates cleanly
    valid_post = client.post(
        f"/api/workspaces/{ws_target.slug}/members/add-existing/",
        {
            "members": [
                {"user_id": str(user_in_shared_and_member.id), "role": 15},
                {"user_id": str(user_in_shared_and_member.id), "role": 20},
            ]
        },
        format="json",
    )
    assert valid_post.status_code == status.HTTP_201_CREATED
    assert valid_post.data["count"] == 1
    assert WorkspaceMember.objects.filter(
        workspace=ws_target, member=user_in_shared_and_member, role=15, is_active=True
    ).exists()


def test_validation_errors_and_conflict_handling():
    super_admin = _create_user("super_val", "super_val@bwp.com", is_superuser=True)
    ws_src = Workspace.objects.create(name="WS Val Src", slug="ws-val-src", owner=super_admin)
    ws_dst = Workspace.objects.create(name="WS Val Dst", slug="ws-val-dst", owner=super_admin)
    staff = _create_user("staff_val", None, "Staff Val")
    orphan = _create_user("orphan_val", None, "Orphan Val")
    WorkspaceMember.objects.create(workspace=ws_src, member=staff, role=15)

    client = APIClient()
    client.force_authenticate(user=super_admin)

    # Malformed source_workspace_id -> 400
    assert (
        client.get(
            f"/api/workspaces/{ws_dst.slug}/members/available-users/",
            {"source_workspace_id": "not-a-uuid"},
        ).status_code
        == status.HTTP_400_BAD_REQUEST
    )

    # Non-dict JSON body -> 400 (not 500)
    assert (
        client.post(
            f"/api/workspaces/{ws_dst.slug}/members/add-existing/",
            [{"user_id": str(staff.id), "role": 15}],
            format="json",
        ).status_code
        == status.HTTP_400_BAD_REQUEST
    )

    # Empty members array -> 400
    assert (
        client.post(
            f"/api/workspaces/{ws_dst.slug}/members/add-existing/",
            {"members": []},
            format="json",
        ).status_code
        == status.HTTP_400_BAD_REQUEST
    )

    # Invalid user_id UUID & invalid role -> 400
    assert (
        client.post(
            f"/api/workspaces/{ws_dst.slug}/members/add-existing/",
            {"members": [{"user_id": "bad-uuid", "role": 15}]},
            format="json",
        ).status_code
        == status.HTTP_400_BAD_REQUEST
    )
    assert (
        client.post(
            f"/api/workspaces/{ws_dst.slug}/members/add-existing/",
            {"members": [{"user_id": str(staff.id), "role": 99}]},
            format="json",
        ).status_code
        == status.HTTP_400_BAD_REQUEST
    )

    # Orphan user (not in any source workspace) for SuperAdmin -> 400 (not misleading 403)
    assert (
        client.post(
            f"/api/workspaces/{ws_dst.slug}/members/add-existing/",
            {"members": [{"user_id": str(orphan.id), "role": 15}]},
            format="json",
        ).status_code
        == status.HTTP_400_BAD_REQUEST
    )

    # Concurrent IntegrityError returns clean 409 Conflict
    with patch("plane.app.views.workspace.existing_member.WorkspaceMember.objects.create", side_effect=IntegrityError):
        conflict_resp = client.post(
            f"/api/workspaces/{ws_dst.slug}/members/add-existing/",
            {"members": [{"user_id": str(staff.id), "role": 15}]},
            format="json",
        )
        assert conflict_resp.status_code == status.HTTP_409_CONFLICT


def test_member_and_guest_forbidden_from_cross_workspace_endpoints():
    owner = _create_user("owner_perm", "owner_perm@bwp.com", is_superuser=True)
    member = _create_user("regular_member", None)
    guest = _create_user("regular_guest", None)
    ws = Workspace.objects.create(name="WS Perm", slug="ws-perm", owner=owner)
    WorkspaceMember.objects.create(workspace=ws, member=member, role=15)
    WorkspaceMember.objects.create(workspace=ws, member=guest, role=5)

    client = APIClient()
    for caller in (member, guest):
        client.force_authenticate(user=caller)
        assert client.get(f"/api/workspaces/{ws.slug}/members/available-users/").status_code == status.HTTP_403_FORBIDDEN
        assert (
            client.post(
                f"/api/workspaces/{ws.slug}/members/add-existing/",
                {"members": [{"user_id": str(owner.id), "role": 15}]},
                format="json",
            ).status_code
            == status.HTTP_403_FORBIDDEN
        )


def test_add_existing_reactivates_previously_removed_member_and_rejects_already_active():
    super_admin = _create_user("super_react", "super_react@bwp.com", is_superuser=True)
    ws_src = Workspace.objects.create(name="WS Src", slug="ws-react-src", owner=super_admin)
    ws_dst = Workspace.objects.create(name="WS Dst", slug="ws-react-dst", owner=super_admin)
    WorkspaceMember.objects.create(workspace=ws_src, member=super_admin, role=20)
    WorkspaceMember.objects.create(workspace=ws_dst, member=super_admin, role=20)

    returning_user = _create_user("returning_staff", None, "Nhân Sự Quay Lại")
    WorkspaceMember.objects.create(workspace=ws_src, member=returning_user, role=15, is_active=True)
    # Previously removed from ws_dst
    WorkspaceMember.objects.create(workspace=ws_dst, member=returning_user, role=5, is_active=False)

    # Before reactivation, deactivated member must receive 404 on workspace-members/me/ (not 200 Guest)
    staff_client = APIClient()
    staff_client.force_authenticate(user=returning_user)
    assert staff_client.get(f"/api/workspaces/{ws_dst.slug}/workspace-members/me/").status_code == status.HTTP_404_NOT_FOUND

    client = APIClient()
    client.force_authenticate(user=super_admin)

    # Returning user must appear in available-users
    list_resp = client.get(f"/api/workspaces/{ws_dst.slug}/members/available-users/")
    assert list_resp.status_code == status.HTTP_200_OK
    assert [u["username"] for u in list_resp.data["users"]] == ["returning_staff"]

    # Re-adding reactivates existing row cleanly with updated role
    add_resp = client.post(
        f"/api/workspaces/{ws_dst.slug}/members/add-existing/",
        {"members": [{"user_id": str(returning_user.id), "role": 20}]},
        format="json",
    )
    assert add_resp.status_code == status.HTTP_201_CREATED
    assert add_resp.data["added"][0]["reactivated"] is True
    assert add_resp.data["added"][0]["role"] == 20

    wm = WorkspaceMember.objects.get(workspace=ws_dst, member=returning_user)
    assert wm.is_active is True
    assert wm.role == 20

    # Adding again when already active is rejected with 400
    dup_resp = client.post(
        f"/api/workspaces/{ws_dst.slug}/members/add-existing/",
        {"members": [{"user_id": str(returning_user.id), "role": 15}]},
        format="json",
    )
    assert dup_resp.status_code == status.HTTP_400_BAD_REQUEST


def test_secondary_account_without_email_receives_both_workspaces_with_distinct_roles():
    super_admin = _create_user("super_multi", "super_multi@bwp.com", is_superuser=True)
    ws_1 = Workspace.objects.create(name="Đơn vị 1", slug="ws-multi-1", owner=super_admin)
    ws_2 = Workspace.objects.create(name="Đơn vị 2", slug="ws-multi-2", owner=super_admin)
    ws_3 = Workspace.objects.create(name="Đơn vị 3", slug="ws-multi-3", owner=super_admin)
    WorkspaceMember.objects.create(workspace=ws_1, member=super_admin, role=20)
    WorkspaceMember.objects.create(workspace=ws_2, member=super_admin, role=20)

    # Secondary account created directly in WS1 without email
    staff = _create_user("nv_hai_don_vi", None, "Nguyễn Hai Đơn Vị")
    original_pw_hash = staff.password
    WorkspaceMember.objects.create(workspace=ws_1, member=staff, role=15, is_active=True)

    # SuperAdmin attaches staff to WS2 as Admin (role=20)
    admin_client = APIClient()
    admin_client.force_authenticate(user=super_admin)
    attach_resp = admin_client.post(
        f"/api/workspaces/{ws_2.slug}/members/add-existing/",
        {"members": [{"user_id": str(staff.id), "role": 20}]},
        format="json",
    )
    assert attach_resp.status_code == status.HTTP_201_CREATED

    # Password and WS1 membership remain intact
    staff.refresh_from_db()
    assert staff.password == original_pw_hash
    assert staff.check_password("StrongPass123!")

    # Secondary account queries /api/users/me/workspaces/
    staff_client = APIClient()
    staff_client.force_authenticate(user=staff)

    ws_list_resp = staff_client.get("/api/users/me/workspaces/")
    assert ws_list_resp.status_code == status.HTTP_200_OK
    roles_by_slug = {item["slug"]: item["role"] for item in ws_list_resp.data}
    assert roles_by_slug == {"ws-multi-1": 15, "ws-multi-2": 20}

    # Per-workspace member-me endpoints reflect distinct roles and return 404 on non-member workspace
    me_ws1 = staff_client.get(f"/api/workspaces/{ws_1.slug}/workspace-members/me/")
    me_ws2 = staff_client.get(f"/api/workspaces/{ws_2.slug}/workspace-members/me/")
    me_ws3 = staff_client.get(f"/api/workspaces/{ws_3.slug}/workspace-members/me/")
    assert me_ws1.status_code == status.HTTP_200_OK
    assert me_ws2.status_code == status.HTTP_200_OK
    assert me_ws3.status_code == status.HTTP_404_NOT_FOUND
    assert me_ws1.data["role"] == 15
    assert me_ws2.data["role"] == 20
