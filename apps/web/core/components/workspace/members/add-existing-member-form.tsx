/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import React, { useEffect, useRef, useState } from "react";
import { observer } from "mobx-react";
import { useParams } from "next/navigation";
import { AlertCircle, Building2, Check, Loader2, Search, Users, X } from "lucide-react";
import { Button } from "@plane/propel/button";
import { ChevronDownIcon } from "@plane/propel/icons";
import { TOAST_TYPE, setToast } from "@plane/propel/toast";
import type { IAddExistingMembersResponse, IAvailableCrossWorkspaceUser, ICrossWorkspaceSource } from "@plane/types";
import { Avatar, CustomSelect } from "@plane/ui";
import { cn, getFileURL } from "@plane/utils";
import { useMember } from "@/hooks/store/use-member";
import { WorkspaceService } from "@/services/workspace.service";

const workspaceService = new WorkspaceService();

const WORKSPACE_ROLES = [
  { value: 20, label: "Quản trị viên (Admin)" },
  { value: 15, label: "Thành viên (Member)" },
  { value: 5, label: "Khách (Guest)" },
];

export type TAddExistingMemberFormProps = {
  workspaceSlug?: string;
  onSuccess?: (result: IAddExistingMembersResponse) => void;
  onCancel?: () => void;
};

export const AddExistingMemberForm = observer(function AddExistingMemberForm(props: TAddExistingMemberFormProps) {
  const { workspaceSlug: propWorkspaceSlug, onSuccess, onCancel } = props;
  const params = useParams();
  const workspaceSlug = (propWorkspaceSlug ?? (params?.workspaceSlug as string | undefined))?.toString() ?? "";

  const {
    workspace: { addExistingMembers },
  } = useMember();

  const [sourceWorkspaces, setSourceWorkspaces] = useState<ICrossWorkspaceSource[]>([]);
  const [users, setUsers] = useState<IAvailableCrossWorkspaceUser[]>([]);
  const [selectedSourceWorkspaceId, setSelectedSourceWorkspaceId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [debouncedSearch, setDebouncedSearch] = useState<string>("");
  const [selectedUsersMap, setSelectedUsersMap] = useState<Record<string, IAvailableCrossWorkspaceUser>>({});
  const [role, setRole] = useState<number>(15);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const requestSeqRef = useRef<number>(0);

  // Reset filters and selection if target workspaceSlug changes while mounted
  useEffect(() => {
    setSelectedSourceWorkspaceId("");
    setSearchQuery("");
    setDebouncedSearch("");
    setSelectedUsersMap({});
    setFetchError(null);
    setSubmitError(null);
  }, [workspaceSlug]);

  // Debounce search input to avoid flooding the API while typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch eligible accounts from other workspaces under PA 1 scope
  useEffect(() => {
    if (!workspaceSlug) {
      setIsLoading(false);
      return;
    }

    const currentSeq = ++requestSeqRef.current;
    setIsLoading(true);
    setFetchError(null);

    const queryParams: { search?: string; source_workspace_id?: string } = {};
    if (debouncedSearch) queryParams.search = debouncedSearch;
    if (selectedSourceWorkspaceId) queryParams.source_workspace_id = selectedSourceWorkspaceId;

    const fetchUsers = async () => {
      try {
        const response = await workspaceService.fetchAvailableCrossWorkspaceUsers(workspaceSlug, queryParams);
        if (requestSeqRef.current !== currentSeq) return;
        setSourceWorkspaces(response.source_workspaces ?? []);
        setUsers(response.users ?? []);
      } catch (error: unknown) {
        if (requestSeqRef.current !== currentSeq) return;
        const err = error as { error?: string; message?: string };
        setFetchError(err?.error || err?.message || "Không thể tải danh sách tài khoản từ đơn vị khác.");
        setUsers([]);
      } finally {
        if (requestSeqRef.current === currentSeq) {
          setIsLoading(false);
        }
      }
    };

    void fetchUsers();

    return () => {
      requestSeqRef.current += 1;
    };
  }, [workspaceSlug, debouncedSearch, selectedSourceWorkspaceId]);

  const selectedUsers = Object.values(selectedUsersMap);
  const selectedCount = selectedUsers.length;

  const toggleUserSelection = (user: IAvailableCrossWorkspaceUser) => {
    setSubmitError(null);
    setSelectedUsersMap((prev) => {
      const next = { ...prev };
      if (next[user.id]) {
        delete next[user.id];
      } else {
        next[user.id] = user;
      }
      return next;
    });
  };

  const removeSelectedUser = (userId: string) => {
    setSelectedUsersMap((prev) => {
      const next = { ...prev };
      delete next[userId];
      return next;
    });
  };

  const clearSelection = () => {
    setSelectedUsersMap({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspaceSlug || isSubmitting || selectedCount === 0) return;

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const response = await addExistingMembers(workspaceSlug, {
        members: selectedUsers.map((user) => ({
          user_id: user.id,
          role: Number(role),
        })),
      });

      setToast({
        type: TOAST_TYPE.SUCCESS,
        title: "Thành công!",
        message:
          response.count === 1
            ? `Đã thêm tài khoản ${response.added[0]?.display_name || response.added[0]?.username} vào đơn vị.`
            : `Đã thêm ${response.count} tài khoản từ đơn vị khác vào đơn vị.`,
      });

      setSelectedUsersMap({});
      if (onSuccess) {
        onSuccess(response);
      }
    } catch (error: unknown) {
      const err = error as { error?: string; message?: string };
      const message = err?.error || err?.message || "Không thể thêm tài khoản vào đơn vị, vui lòng thử lại.";
      setSubmitError(message);
      setToast({
        type: TOAST_TYPE.ERROR,
        title: "Lỗi thêm thành viên",
        message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedSourceWorkspaceLabel =
    selectedSourceWorkspaceId === ""
      ? "Tất cả đơn vị khác"
      : (sourceWorkspaces.find((ws) => ws.id === selectedSourceWorkspaceId)?.name ?? "Tất cả đơn vị khác");

  const activeError = submitError || fetchError;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-5">
      {activeError && (
        <div className="flex items-center gap-2 rounded-md border border-danger-strong/30 bg-danger-subtle/10 p-3 text-13 text-danger-primary">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{activeError}</span>
        </div>
      )}

      {/* Filters: Source Workspace + Search */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <span className="block text-13 font-medium text-primary">Lọc theo đơn vị nguồn</span>
          {sourceWorkspaces.length === 0 ? (
            <div className="flex w-full cursor-not-allowed items-center justify-between gap-1 rounded-md border border-subtle bg-surface-2 px-3 py-2 text-left text-13 text-placeholder">
              <span className="flex items-center gap-1.5 truncate">
                <Building2 className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{selectedSourceWorkspaceLabel}</span>
              </span>
              <ChevronDownIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </div>
          ) : (
            <CustomSelect
              value={selectedSourceWorkspaceId}
              onChange={(val: string) => setSelectedSourceWorkspaceId(val)}
              customButtonClassName="w-full"
              customButton={
                <div className="shadow-sm flex w-full items-center justify-between gap-1 rounded-md border border-subtle bg-surface-1 px-3 py-2 text-left text-13 text-primary duration-200 hover:bg-layer-1 focus:outline-none">
                  <span className="flex items-center gap-1.5 truncate">
                    <Building2 className="h-3.5 w-3.5 shrink-0 text-secondary" />
                    <span className="truncate">{selectedSourceWorkspaceLabel}</span>
                  </span>
                  <ChevronDownIcon className="h-3.5 w-3.5 shrink-0 text-secondary" aria-hidden="true" />
                </div>
              }
              input
            >
              <CustomSelect.Option value="">Tất cả đơn vị khác</CustomSelect.Option>
              {sourceWorkspaces.map((ws) => (
                <CustomSelect.Option key={ws.id} value={ws.id}>
                  {ws.name}
                </CustomSelect.Option>
              ))}
            </CustomSelect>
          )}
        </div>

        <div className="space-y-1">
          <label className="block text-13 font-medium text-primary" htmlFor="cross-workspace-user-search">
            Tìm tài khoản
          </label>
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-placeholder" />
            <input
              id="cross-workspace-user-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Họ tên, tên đăng nhập hoặc email..."
              className="focus:border-accent-primary w-full rounded-md border border-subtle bg-surface-1 py-2 pr-8 pl-8 text-13 text-primary transition-colors outline-none placeholder:text-placeholder"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 p-0.5 text-placeholder transition-colors hover:text-primary"
                aria-label="Xóa tìm kiếm"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Selected chips summary */}
      {selectedCount > 0 && (
        <div className="rounded-md border border-subtle bg-surface-2 p-2.5">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-12 font-medium text-primary">Đã chọn {selectedCount} tài khoản</span>
            <button
              type="button"
              onClick={clearSelection}
              className="text-12 font-medium text-secondary transition-colors hover:text-danger-primary"
            >
              Bỏ chọn tất cả
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {selectedUsers.map((user) => (
              <span
                key={user.id}
                className="inline-flex items-center gap-1 rounded-full border border-subtle bg-surface-1 px-2 py-0.5 text-12 text-primary"
              >
                <span className="max-w-[160px] truncate">{user.display_name || user.username}</span>
                <button
                  type="button"
                  onClick={() => removeSelectedUser(user.id)}
                  className="text-placeholder transition-colors hover:text-primary"
                  aria-label={`Bỏ chọn ${user.display_name || user.username}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Candidate Users List */}
      <div className="space-y-1">
        <span className="block text-13 font-medium text-primary">
          Chọn tài khoản từ đơn vị khác <span className="text-danger-primary">*</span>
        </span>
        <div className="max-h-60 divide-y divide-subtle overflow-y-auto rounded-md border border-subtle bg-surface-1">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-13 text-secondary">
              <Loader2 className="h-4 w-4 animate-spin text-accent-primary" />
              <span>Đang tải danh sách tài khoản...</span>
            </div>
          ) : fetchError ? (
            <div className="flex flex-col items-center justify-center gap-1.5 px-4 py-8 text-center text-13 text-danger-primary">
              <AlertCircle className="h-5 w-5" />
              <span>Không thể tải danh sách tài khoản. Vui lòng thử lại sau.</span>
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-1.5 px-4 py-8 text-center text-13 text-secondary">
              <Users className="h-5 w-5 text-placeholder" />
              <span>
                {sourceWorkspaces.length === 0
                  ? "Bạn hiện chưa quản trị đơn vị nào khác để chọn tài khoản."
                  : debouncedSearch || selectedSourceWorkspaceId
                    ? "Không tìm thấy tài khoản phù hợp với bộ lọc hiện tại."
                    : "Tất cả tài khoản ở các đơn vị khác đều đã là thành viên của đơn vị này."}
              </span>
            </div>
          ) : (
            users.map((user) => {
              const isSelected = Boolean(selectedUsersMap[user.id]);
              const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ");
              const primaryLabel = user.display_name || fullName || user.username;
              const secondaryMeta = [user.username ? `@${user.username}` : null, user.email]
                .filter(Boolean)
                .join(" · ");

              return (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => toggleUserSelection(user)}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors hover:bg-layer-1",
                    {
                      "bg-accent-primary/5": isSelected,
                    }
                  )}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <span
                      className={cn(
                        "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                        isSelected
                          ? "border-accent-primary bg-accent-primary text-on-color"
                          : "border-strong bg-surface-1"
                      )}
                    >
                      {isSelected && <Check className="h-3 w-3" />}
                    </span>
                    <Avatar name={primaryLabel} src={getFileURL(user.avatar_url ?? "")} size={28} shape="circle" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-13 font-medium text-primary">{primaryLabel}</div>
                      {secondaryMeta && <div className="truncate text-12 text-secondary">{secondaryMeta}</div>}
                    </div>
                  </div>
                  {user.workspaces.length > 0 && (
                    <div className="flex max-w-[40%] shrink-0 flex-wrap justify-end gap-1">
                      {user.workspaces.map((ws) => (
                        <span
                          key={ws.id}
                          className="max-w-[140px] truncate rounded bg-layer-2 px-1.5 py-0.5 text-11 text-secondary"
                          title={ws.name}
                        >
                          {ws.name}
                        </span>
                      ))}
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Role in Target Workspace */}
      <div className="space-y-1">
        <span className="block text-13 font-medium text-primary">
          Vai trò trong đơn vị <span className="text-danger-primary">*</span>
        </span>
        <CustomSelect
          value={role}
          onChange={(val: number) => setRole(Number(val))}
          customButtonClassName="w-full"
          customButton={
            <div className="shadow-sm flex w-full items-center justify-between gap-1 rounded-md border border-subtle px-3 py-2 text-left text-13 text-primary duration-200 hover:bg-layer-1 focus:outline-none">
              <span>{WORKSPACE_ROLES.find((r) => r.value === Number(role))?.label ?? "Chọn vai trò"}</span>
              <ChevronDownIcon className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
            </div>
          }
          input
        >
          {WORKSPACE_ROLES.map((item) => (
            <CustomSelect.Option key={item.value} value={item.value}>
              {item.label}
            </CustomSelect.Option>
          ))}
        </CustomSelect>
      </div>

      {/* Actions */}
      <div className="mt-5 flex items-center justify-end gap-2 border-t border-subtle pt-3">
        {onCancel && (
          <Button variant="secondary" size="lg" onClick={onCancel} type="button">
            Hủy
          </Button>
        )}
        <Button variant="primary" size="lg" type="submit" loading={isSubmitting} disabled={selectedCount === 0}>
          {isSubmitting ? "Đang thêm..." : selectedCount > 1 ? `Thêm ${selectedCount} tài khoản` : "Thêm vào đơn vị"}
        </Button>
      </div>
    </form>
  );
});
