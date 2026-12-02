/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { GOD_MODE_URL } from "@plane/constants";
import { Button } from "@plane/propel/button";
// assets
import GradientBgLogo from "@/app/assets/auth/gradient-bg-logo.webp?url";
// components
import { BrandLogo } from "@/components/common/brand-logo";
import { CopyrightFooter } from "@/components/common/copyright-footer";
import DefaultLayout from "@/layouts/default-layout";

export function InstanceNotReady() {
  return (
    <DefaultLayout>
      <div className="relative z-10 flex h-screen w-screen overflow-hidden">
        {/* Background decorations */}
        <img
          src={GradientBgLogo}
          className="pointer-events-none absolute -top-24 -left-32 h-56 w-96 opacity-15"
          alt=""
          aria-hidden="true"
        />
        <img
          src={GradientBgLogo}
          className="pointer-events-none absolute -right-20 -bottom-16 h-56 w-96 opacity-15"
          alt=""
          aria-hidden="true"
        />
        {/* Main content */}
        <div className="flex h-full w-full flex-col overflow-y-auto">
          <div className="flex w-full flex-1 flex-col items-center px-8 pt-6 pb-6">
            <div className="sticky top-0 flex w-full shrink-0 items-center justify-between gap-6">
              <BrandLogo className="h-10 w-auto" />
            </div>
            <div className="flex w-full flex-1 flex-col items-center justify-center gap-7 py-6">
              <div className="flex flex-col items-center gap-11">
                <BrandLogo className="h-24 w-auto" />
                <div className="flex max-w-124 flex-col items-center gap-3">
                  <h1 className="text-h2-semibold text-primary">Welcome to BWP Notebook</h1>
                  <p className="text-center text-body-md-regular text-secondary">
                    Set up your instance and create your first workspace to begin managing projects and work.
                  </p>
                </div>
              </div>
              <a href={GOD_MODE_URL} className="w-72">
                <Button variant="primary" className="w-full" size="xl">
                  Get started
                </Button>
              </a>
            </div>
          </div>
          <CopyrightFooter />
        </div>
      </div>
    </DefaultLayout>
  );
}
