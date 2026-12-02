/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { AuthRoot } from "@/components/account/auth-forms/auth-root";
import { CopyrightFooter } from "@/components/common/copyright-footer";
import type { EAuthModes } from "@/helpers/authentication.helper";
import { AuthFooter } from "./footer";
import { AuthHeader } from "./header";

type AuthBaseProps = {
  authType: EAuthModes;
};

export function AuthBase({ authType }: AuthBaseProps) {
  return (
    <div className="relative z-10 flex h-screen w-screen flex-col overflow-x-hidden overflow-y-auto">
      <div className="flex w-full flex-1 flex-col items-center px-6 pt-6 pb-6 sm:px-8">
        <AuthHeader type={authType} />
        <AuthRoot authMode={authType} />
        <AuthFooter />
      </div>
      <CopyrightFooter />
    </div>
  );
}
