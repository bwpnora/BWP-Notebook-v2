/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

// plane imports
import { EAuthModes } from "@plane/constants";
// components
import { ResetPasswordForm } from "@/components/account/auth-forms/reset-password";
import { AuthHeader } from "@/components/auth-screens/header";
import { CopyrightFooter } from "@/components/common/copyright-footer";
// helpers
import { EPageTypes } from "@/helpers/authentication.helper";
// layouts
import DefaultLayout from "@/layouts/default-layout";
import { AuthenticationWrapper } from "@/lib/wrappers/authentication-wrapper";

function SetPasswordPage() {
  return (
    <DefaultLayout>
      <AuthenticationWrapper pageType={EPageTypes.SET_PASSWORD}>
        <div className="relative z-10 flex h-screen w-screen flex-col overflow-x-hidden overflow-y-auto">
          <div className="flex w-full flex-1 flex-col items-center px-6 pt-6 pb-6 sm:px-8">
            <AuthHeader type={EAuthModes.SIGN_IN} pageTitle="Thiết lập mật khẩu" />
            <ResetPasswordForm />
          </div>
          <CopyrightFooter />
        </div>
      </AuthenticationWrapper>
    </DefaultLayout>
  );
}

export default SetPasswordPage;
