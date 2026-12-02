/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getCopyrightNoticeParts, resolveSignInOnlyEmailCheck, resolveSignInOnlyErrorStep } from "../branding";

const REPO_ROOT = path.resolve(import.meta.dirname, "../../../..");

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

describe("resolveSignInOnlyErrorStep", () => {
  it("keeps sign-in password errors on the password step", () => {
    expect(resolveSignInOnlyErrorStep("5065")).toBe("password");
  });

  it("keeps sign-in magic code errors on the unique_code step", () => {
    for (const code of ["5090", "5080", "5095", "5100"]) {
      expect(resolveSignInOnlyErrorStep(code)).toBe("unique_code");
    }
  });

  it("keeps sign-up error codes on the email step so the UI never flips into sign-up mode", () => {
    for (const code of ["5035", "5050", "5092", "5097", "5102"]) {
      expect(resolveSignInOnlyErrorStep(code)).toBe("email");
    }
  });
});

describe("web branding & public layout invariants", () => {
  it("never flips AuthRoot to EAuthModes.SIGN_UP on error_code params", () => {
    const authRoot = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/core/components/account/auth-forms/auth-root.tsx"),
      "utf8"
    );
    expect(authRoot).not.toContain("setAuthMode(EAuthModes.SIGN_UP)");
  });

  it("places CopyrightFooter inside the scrollable onboarding steps container rather than pinned outside", () => {
    const onboardingSteps = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/core/components/onboarding/steps/root.tsx"),
      "utf8"
    );
    expect(onboardingSteps).toContain("<CopyrightFooter");
    const onboardingPage = fs.readFileSync(path.join(REPO_ROOT, "apps/web/app/(all)/onboarding/page.tsx"), "utf8");
    expect(onboardingPage).not.toMatch(/<\/div>\s*<CopyrightFooter\s*\/>\s*<\/div>\s*<\/div>\s*<\/div>/);
  });

  it("uses BWP Notebook titles on account/sign-up layouts and redirects signup aliases straight to /", () => {
    const layoutFiles = [
      "apps/web/app/(all)/accounts/forgot-password/layout.tsx",
      "apps/web/app/(all)/accounts/reset-password/layout.tsx",
      "apps/web/app/(all)/accounts/set-password/layout.tsx",
      "apps/web/app/(all)/sign-up/layout.tsx",
    ];
    for (const rel of layoutFiles) {
      const content = fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");
      expect(content).not.toContain("- Plane");
      expect(content).toContain("BWP Notebook");
    }

    for (const rel of [
      "apps/web/app/routes/redirects/core/accounts-signup.tsx",
      "apps/web/app/routes/redirects/core/register.tsx",
    ]) {
      const content = fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");
      expect(content).not.toContain("/sign-up");
      expect(content).toContain('redirect("/")');
    }
  });

  it("removes leftover Plane branding and upstream plane.so links on rebranded public/fallback/tour screens", () => {
    const rebrandedFiles = [
      "apps/web/core/components/instance/not-ready-view.tsx",
      "apps/web/core/components/instance/maintenance-message.tsx",
      "apps/web/core/components/onboarding/tour/root.tsx",
      "apps/web/app/(all)/workspace-invitations/page.tsx",
      "apps/web/app/error/prod.tsx",
    ];
    const forbidden = [
      "Welcome to Plane",
      "Plane account",
      "Plane didn",
      "support@plane.so",
      "status.plane.so",
      "@planepowers",
      "forum.plane.so",
    ];
    for (const rel of rebrandedFiles) {
      const content = fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");
      for (const token of forbidden) {
        expect(content, `${rel} should not contain "${token}"`).not.toContain(token);
      }
    }
  });
});
