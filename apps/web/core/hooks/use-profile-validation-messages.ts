/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { useMemo } from "react";
import { useTranslation } from "@plane/i18n";
import type { TDisplayNameValidationMessages, TPersonNameValidationMessages } from "@plane/utils";

export function useProfileValidationMessages(): {
  personNameMessages: TPersonNameValidationMessages;
  displayNameMessages: TDisplayNameValidationMessages;
} {
  const { t } = useTranslation();

  return useMemo(
    () => ({
      personNameMessages: {
        required: t("account_settings.profile.validation.person_name.required"),
        maxLength: t("account_settings.profile.validation.person_name.max_length"),
        injectionChars: t("account_settings.profile.validation.person_name.injection_chars"),
        invalidChars: t("account_settings.profile.validation.person_name.invalid_chars"),
      },
      displayNameMessages: {
        required: t("account_settings.profile.validation.display_name.required"),
        maxLength: t("account_settings.profile.validation.display_name.max_length"),
        injectionChars: t("account_settings.profile.validation.display_name.injection_chars"),
        invalidChars: t("account_settings.profile.validation.display_name.invalid_chars"),
        alphanumericRequired: t("account_settings.profile.validation.display_name.alphanumeric_required"),
      },
    }),
    [t]
  );
}
