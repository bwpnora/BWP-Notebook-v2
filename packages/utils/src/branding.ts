/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

export type TCopyrightNoticeParts = {
  year: number;
  prefix: string;
  author: string;
  fullText: string;
};

export function getCopyrightNoticeParts(date: Date = new Date()): TCopyrightNoticeParts {
  const year = date.getFullYear();
  const prefix = `Copyright © ${year} — Website by `;
  const author = "IT Leon";

  return {
    year,
    prefix,
    author,
    fullText: `${prefix}${author}`,
  };
}

export type TSignInOnlyEmailDecision = "password" | "unique_code" | "reject_not_found";

export function resolveSignInOnlyEmailCheck(response: {
  existing: boolean;
  status?: string | null;
}): TSignInOnlyEmailDecision {
  if (!response.existing) {
    return "reject_not_found";
  }

  return response.status === "MAGIC_CODE" ? "unique_code" : "password";
}

export type TSignInOnlyErrorStep = "email" | "password" | "unique_code";

const SIGN_IN_PASSWORD_ERROR_CODES = new Set(["5065"]);
const SIGN_IN_MAGIC_CODE_ERROR_CODES = new Set(["5080", "5090", "5095", "5100"]);

export function resolveSignInOnlyErrorStep(errorCode: string): TSignInOnlyErrorStep {
  if (SIGN_IN_PASSWORD_ERROR_CODES.has(errorCode)) {
    return "password";
  }
  if (SIGN_IN_MAGIC_CODE_ERROR_CODES.has(errorCode)) {
    return "unique_code";
  }
  return "email";
}

export type TOnboardingUserIdentity = {
  first_name?: string | null;
  last_name?: string | null;
  display_name?: string | null;
  email?: string | null;
  username?: string | null;
};

export function getInitialOnboardingName(
  user?: Pick<TOnboardingUserIdentity, "first_name" | "display_name"> | null
): string {
  const firstName = user?.first_name?.trim();
  if (firstName) return firstName;

  const displayName = user?.display_name?.trim();
  if (displayName) return displayName;

  return "";
}

export function getUserAvatarInitial(
  primary?: string | null,
  fallbacks: Array<string | null | undefined> = []
): string {
  for (const candidate of [primary, ...fallbacks]) {
    const trimmed = candidate?.trim();
    if (trimmed && trimmed.length > 0) {
      return Array.from(trimmed)[0].toUpperCase();
    }
  }
  return "U";
}

export function getOnboardingDisplayName(user?: TOnboardingUserIdentity | null, fallbackName?: string | null): string {
  const fullName = [user?.first_name?.trim(), user?.last_name?.trim()].filter(Boolean).join(" ");
  if (fullName) return fullName;

  const displayName = user?.display_name?.trim();
  if (displayName) return displayName;

  const fallback = fallbackName?.trim();
  if (fallback) return fallback;

  return user?.email?.trim() || user?.username?.trim() || "";
}

export function getProfileHeaderSubtitle(user?: Pick<TOnboardingUserIdentity, "email" | "username"> | null): string {
  return user?.email?.trim() || user?.username?.trim() || "";
}
