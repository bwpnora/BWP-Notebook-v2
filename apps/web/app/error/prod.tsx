/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { useTheme } from "next-themes";
// plane imports
import { Button } from "@plane/propel/button";
// assets
import maintenanceModeDarkModeImage from "@/app/assets/instance/maintenance-mode-dark.svg?url";
import maintenanceModeLightModeImage from "@/app/assets/instance/maintenance-mode-light.svg?url";
// components
import { CopyrightFooter } from "@/components/common/copyright-footer";
// layouts
import DefaultLayout from "@/layouts/default-layout";

// Production Error Component
interface ProdErrorComponentProps {
  onGoHome: () => void;
}

export function ProdErrorComponent({ onGoHome }: ProdErrorComponentProps) {
  // hooks
  const { resolvedTheme } = useTheme();

  // derived values
  const maintenanceModeImage = resolvedTheme === "dark" ? maintenanceModeDarkModeImage : maintenanceModeLightModeImage;

  return (
    <DefaultLayout>
      <div className="flex h-full w-full flex-col overflow-y-auto bg-surface-1">
        <div className="relative container mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-2 gap-y-6 px-6 py-8 text-center">
          <div className="relative w-full">
            <img
              src={maintenanceModeImage}
              height="176"
              width="288"
              alt="Error illustration"
              className="h-full w-full object-fill object-center"
            />
          </div>
          <div className="relative mt-4 flex w-full flex-col gap-4">
            <div className="flex flex-col gap-2.5">
              <h1 className="text-left text-18 font-semibold text-primary">&#x1F6A7; Đã xảy ra lỗi không mong muốn!</h1>
              <span className="text-left text-14 font-medium text-secondary">
                Hệ thống gặp sự cố tạm thời. Vui lòng thử tải lại trang hoặc liên hệ bộ phận IT nếu vấn đề vẫn tiếp
                diễn.
              </span>
            </div>

            <div className="flex items-center justify-start gap-6">
              <Button variant="primary" size="lg" onClick={onGoHome}>
                Về trang chủ
              </Button>
            </div>
          </div>
        </div>
        <CopyrightFooter />
      </div>
    </DefaultLayout>
  );
}
