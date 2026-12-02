/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { useTheme } from "next-themes";
// assets
import maintenanceModeDarkModeImage from "@/app/assets/instance/maintenance-mode-dark.svg?url";
import maintenanceModeLightModeImage from "@/app/assets/instance/maintenance-mode-light.svg?url";
// layouts
import DefaultLayout from "@/layouts/default-layout";
// components
import { CopyrightFooter } from "@/components/common/copyright-footer";
import { MaintenanceMessage } from "./maintenance-message";

export function MaintenanceView() {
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
              alt="ProjectSettingImg"
              className="h-full w-full object-fill object-center"
            />
          </div>
          <div className="relative mt-4 flex w-full flex-col gap-4">
            <MaintenanceMessage />
          </div>
        </div>
        <CopyrightFooter />
      </div>
    </DefaultLayout>
  );
}
