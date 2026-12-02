/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import type React from "react";
import { observer } from "mobx-react";
import Link from "next/link";
import { useTranslation } from "@plane/i18n";
import { BrandLogo } from "@/components/common/brand-logo";
import { PageHead } from "@/components/core/page-title";
import { EAuthModes } from "@/helpers/authentication.helper";

const authPageTitleMap = {
  [EAuthModes.SIGN_IN]: "auth.common.login",
  [EAuthModes.SIGN_UP]: "auth.common.login",
} as const;

type AuthHeaderProps = {
  type: EAuthModes;
  pageTitle?: string;
};

export const AuthHeader = observer(function AuthHeader({ type, pageTitle }: AuthHeaderProps) {
  const { t } = useTranslation();

  return <AuthHeaderBase pageTitle={pageTitle ?? t(authPageTitleMap[type])} />;
});

type TAuthHeaderBase = {
  pageTitle: string;
  additionalAction?: React.ReactNode;
};

export function AuthHeaderBase(props: TAuthHeaderBase) {
  const { pageTitle, additionalAction } = props;
  return (
    <>
      <PageHead title={`${pageTitle} - BWP Notebook`} />
      <div className="sticky top-0 flex w-full flex-shrink-0 items-center justify-between gap-6">
        <Link href="/">
          <BrandLogo className="h-10 w-auto sm:h-11" />
        </Link>
        {additionalAction}
      </div>
    </>
  );
}
