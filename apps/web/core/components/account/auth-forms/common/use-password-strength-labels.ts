/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { useMemo } from "react";
import { E_PASSWORD_STRENGTH } from "@plane/constants";
import { useTranslation } from "@plane/i18n";
import type { TPasswordStrengthLabels } from "@plane/ui";

export function usePasswordStrengthLabels(): TPasswordStrengthLabels {
  const { t } = useTranslation();

  return useMemo(
    () => ({
      strengthMessages: {
        [E_PASSWORD_STRENGTH.EMPTY]: t("auth.common.password.errors.empty"),
        [E_PASSWORD_STRENGTH.LENGTH_NOT_VALID]: t("auth.common.password.errors.too_short"),
        [E_PASSWORD_STRENGTH.STRENGTH_NOT_VALID]: t("auth.common.password.errors.strength.weak"),
        [E_PASSWORD_STRENGTH.STRENGTH_VALID]: t("auth.common.password.errors.strength.strong"),
      },
      criteriaLabels: {
        length: t("auth.common.password.criteria.length"),
        uppercase: t("auth.common.password.criteria.uppercase"),
        lowercase: t("auth.common.password.criteria.lowercase"),
        number: t("auth.common.password.criteria.number"),
        special: t("auth.common.password.criteria.special"),
      },
    }),
    [t]
  );
}
