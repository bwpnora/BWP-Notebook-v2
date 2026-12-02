/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import React, { useEffect } from "react";
import { useParams } from "next/navigation";
import { observer } from "mobx-react";
// i18n
import { useTranslation } from "@plane/i18n";
// components
import { LogoSpinner } from "@/components/common/logo-spinner";
import { PageHead } from "@/components/core/page-title";
import { MemberPortalHeader, MemberTaskForm } from "@/components/member-portal";
// constants & hooks
import { ENABLE_CREATE_TASK_PORTAL } from "@/constants/feature-flags";
import { useAppRouter } from "@/hooks/use-app-router";

type CreateTaskPageProps = {
  params?: {
    workspaceSlug?: string;
  };
};

function CreateTaskPage(props: CreateTaskPageProps) {
  const params = useParams();
  const router = useAppRouter();
  const routeWorkspaceSlug = props?.params?.workspaceSlug;
  const workspaceSlug =
    routeWorkspaceSlug ||
    (Array.isArray(params?.workspaceSlug) ? params?.workspaceSlug[0] : params?.workspaceSlug) ||
    "";

  const { currentLocale } = useTranslation();
  const isVietnamese = currentLocale === "vi-VN" || currentLocale?.startsWith("vi") || !currentLocale;

  useEffect(() => {
    if (!ENABLE_CREATE_TASK_PORTAL) {
      router.replace(workspaceSlug ? `/${workspaceSlug}` : "/");
    }
  }, [router, workspaceSlug]);

  if (!ENABLE_CREATE_TASK_PORTAL) {
    return (
      <div className="grid h-full w-full place-items-center">
        <LogoSpinner />
      </div>
    );
  }

  return (
    <div className="bg-custom-background-90 flex h-full w-full flex-col overflow-y-auto">
      <PageHead title={isVietnamese ? "Tạo công việc mới - BWP Notebook" : "Create New Task - BWP Notebook"} />
      <div className="shadow-xs sticky top-0 z-20 shrink-0">
        <MemberPortalHeader workspaceSlug={workspaceSlug} />
      </div>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 pb-24 sm:px-6">
        <div className="bg-custom-background-100 border-custom-border-200 shadow-sm rounded-lg border p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="text-custom-text-100 text-xl font-bold">
              {isVietnamese ? "Tạo công việc mới" : "Create New Task"}
            </h2>
            <p className="text-custom-text-300 text-sm mt-1">
              {isVietnamese
                ? "Nhập thông tin công việc cần giao hoặc yêu cầu vận hành cho phòng ban của bạn."
                : "Enter task details or operational requests for your department."}
            </p>
          </div>
          <MemberTaskForm workspaceSlug={workspaceSlug} />
        </div>
      </main>
    </div>
  );
}

export default observer(CreateTaskPage);
