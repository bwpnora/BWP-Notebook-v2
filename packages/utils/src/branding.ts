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
