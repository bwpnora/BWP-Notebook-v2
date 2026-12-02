/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { describe, expect, it } from "vitest";
import { getCopyrightNoticeParts, resolveSignInOnlyEmailCheck } from "../branding";

describe("getCopyrightNoticeParts", () => {
  it("formats the exact copyright notice for 2026", () => {
    const result = getCopyrightNoticeParts(new Date("2026-12-02T00:00:00Z"));
    expect(result).toEqual({
      year: 2026,
      prefix: "Copyright © 2026 — Website by ",
      author: "IT Leon",
      fullText: "Copyright © 2026 — Website by IT Leon",
    });
  });

  it("automatically updates the year across future dates", () => {
    const result = getCopyrightNoticeParts(new Date("2030-01-15T00:00:00Z"));
    expect(result.year).toBe(2030);
    expect(result.fullText).toBe("Copyright © 2030 — Website by IT Leon");
  });

  it("defaults to the current system year when no date is passed", () => {
    const currentYear = new Date().getFullYear();
    const result = getCopyrightNoticeParts();
    expect(result.year).toBe(currentYear);
    expect(result.fullText).toBe(`Copyright © ${currentYear} — Website by IT Leon`);
  });
});

describe("resolveSignInOnlyEmailCheck", () => {
  it("routes existing CREDENTIAL users to password step", () => {
    expect(resolveSignInOnlyEmailCheck({ existing: true, status: "CREDENTIAL" })).toBe("password");
  });

  it("routes existing MAGIC_CODE users to unique_code step", () => {
    expect(resolveSignInOnlyEmailCheck({ existing: true, status: "MAGIC_CODE" })).toBe("unique_code");
  });

  it("rejects non-existing users for CREDENTIAL status instead of switching to sign-up", () => {
    expect(resolveSignInOnlyEmailCheck({ existing: false, status: "CREDENTIAL" })).toBe("reject_not_found");
  });

  it("rejects non-existing users for MAGIC_CODE status instead of switching to sign-up", () => {
    expect(resolveSignInOnlyEmailCheck({ existing: false, status: "MAGIC_CODE" })).toBe("reject_not_found");
  });
});
