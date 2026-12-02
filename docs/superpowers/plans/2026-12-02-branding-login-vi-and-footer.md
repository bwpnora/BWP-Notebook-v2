# BWP Notebook Branding, Vietnamese Login & Copyright Footer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebrand `apps/web` from Plane to Imperial Dalat / Best Western Premier, localize the entire login & password-recovery flow to Vietnamese while disabling public Sign Up and hiding `TermsAndConditions`, and ship a reusable minimalist `CopyrightFooter` (`Copyright © {year} — Website by IT Leon`) across all public/fallback/non-workspace pages.

**Architecture:** Keep `@plane/propel` untouched; introduce preprocessed Light/Dark PNG brand assets under `apps/web/app/assets/brand/`, a centralized `BrandLogo` (`variant="full" | "mark"`) component replacing all 8 Plane logo call sites + `LogoSpinner` + favicons, pure testable helpers in `@plane/utils`, localized copy in `@plane/i18n` with backward-compatible optional localization props on `@plane/ui` (`OAuthOptions`, `PasswordStrengthIndicator`), and a semantic `CopyrightFooter` pinned to the bottom of every public/fallback page via flex layout (`mt-auto`, no `position: fixed`).

**Tech Stack:** React Router v7, Vite (`assetsInlineLimit: 0`), React 19, TypeScript (strict), Tailwind CSS v4 (`@plane/tailwind-config`, `@custom-variant dark`), `next-themes`, `@plane/i18n`, `@plane/ui`, `@plane/utils` (Vitest), Python Pillow (one-time asset preprocessing), OxLint / OxFmt.

**Spec:** [docs/superpowers/specs/2026-12-02-branding-login-vi-and-footer-design.md](../specs/2026-12-02-branding-login-vi-and-footer-design.md)

## Global Constraints

- Scope is `apps/web` (package name `"web"`), `packages/i18n`, `packages/ui` (backward-compatible optional props only), and `packages/utils`; do not modify `apps/admin`, `apps/space`, `apps/api`, `packages/propel`, or `pnpm-lock.yaml`.
- Do not install new npm/pnpm dependencies; CI runs `pnpm install --frozen-lockfile`.
- Preserve existing SPDX license headers on modified files and preserve existing modal link functionality in `ProductUpdatesFooter`.
- Footer copy is exact: `Copyright © {currentYear} — Website by IT Leon` (dynamic `new Date().getFullYear()`, em-dash `—`, font size `13px`/`text-13`, regular weight `400`, `"IT Leon"` weight `600`, `border-t border-subtle`, `16–20px` vertical padding, transparent background, `200ms` hover color transition on `"IT Leon"`, zero gradients/icons/shadows/decorations, never `position: fixed`, zero duplicates).
- Do not render `CopyrightFooter` inside authenticated full-viewport shells (`/[workspaceSlug]/...`, `/settings/profile/...`).
- Keep `WorkspaceLogo` (workspace avatars) and project emoji/icon `Logo` pickers untouched.

## Review Focus

1. **BWP Red Oval & Interior `"BWP"` Integrity in `bwp-premier-light.png`:** Recoloring white text outside the red oval in `Logo/6 PNG.png` must convert right-side white `"PREMIER BEST WESTERN"` pixels to dark charcoal (`#1F2937`) while leaving both the crimson red oval AND the white `"BWP"` lettering _inside_ the oval completely untouched. _(Pinned by Pillow pixel verification in Task 1.)_
2. **Sign-Up Bypass via Unknown Email/Username:** Calling `resolveSignInOnlyEmailCheck` with `existing: false` (for both `"CREDENTIAL"` and `"MAGIC_CODE"` statuses) must return `"reject_not_found"` and never advance to sign-up password/code steps. _(Pinned by Vitest tests in Task 2 and wired in Task 5.)_
3. **Dynamic Copyright Year Formatting:** `getCopyrightNoticeParts` must compute the year dynamically across arbitrary dates (e.g., `2026`, `2027`, `2030`) with exact em-dash punctuation and separated `"IT Leon"` author string. _(Pinned by Vitest tests in Task 2.)_
4. **i18n Parity & Zero Stray English / `"Plane"` / Sign-Up Links in Auth:** Every new key in `packages/i18n/src/locales/en/auth.json` must exist in `vi-VN/auth.json` with zero collisions or path conflicts, and `apps/web/helpers/authentication.helper.tsx` must have zero `"Create one"` sign-up links or untranslated error copy. _(Pinned by `sync:check` in Task 3 and grep verification in Task 5.)_
5. **Responsive & Theme Layout Integrity on Public Pages:** At `1440×900`, `768×1024`, and `375×667` in both Light and Dark modes, `CopyrightFooter` sits at the bottom of the viewport without `position: fixed`, zero overlap with partner logos/forms, zero horizontal overflow, and exactly one `<footer>` per page. _(Pinned by Task 7 live browser audit.)_

---

## File Structure Map

- **Assets & Metadata (Task 1):**
  - `apps/web/app/assets/brand/{imperial-dalat-logo,imperial-dalat-mark,bw-premier-collection-light,bw-premier-collection-dark,bwp-premier-light,bwp-premier-dark}.png`
  - `apps/web/app/assets/favicon/*`, `apps/web/app/assets/icons/*`, `apps/web/public/favicon/*`, `apps/web/public/icons/*`, `apps/web/public/plane-logos/plane-mobile-pwa.png`
  - `apps/web/public/manifest.json`, `apps/web/public/site.webmanifest.json`, `apps/web/app/root.tsx`, `apps/web/app/layout.tsx`, `apps/web/core/components/core/page-title.tsx`
- **Pure Testable Helpers (Task 2):**
  - `packages/utils/src/branding.ts`, `packages/utils/src/__tests__/branding.test.ts`, `packages/utils/src/index.ts`
- **Shared Localization & UI Props (Task 3):**
  - `packages/i18n/src/locales/{en,vi-VN}/auth.json`
  - `packages/ui/src/oauth/oauth-options.tsx`, `packages/ui/src/form-fields/password/{helper,indicator}.tsx`
- **Brand Logo & Spinner Swap (Task 4):**
  - `apps/web/core/components/common/{brand-logo,logo-spinner}.tsx`
  - 8 logo call sites across `apps/web`
- **Login & Auth Localization + Sign-Up Removal (Task 5):**
  - `apps/web/core/components/auth-screens/{footer,header}.tsx`
  - `apps/web/core/components/account/auth-forms/{auth-header,auth-root,form-root,password,forgot-password,reset-password,set-password}.tsx`
  - `apps/web/core/hooks/oauth/core.tsx`, `apps/web/helpers/authentication.helper.tsx`, `apps/web/app/(all)/sign-up/page.tsx`
- **Global Public Copyright Footer (Task 6):**
  - `apps/web/core/components/common/copyright-footer.tsx`
  - 13 public/fallback/non-workspace layouts in `apps/web`
- **End-to-End Verification & Build Sync (Task 7):**
  - Full typecheck, lint, unit tests, Vite build, browser Light/Dark responsive visual verification, and `custom_frontend/build/client` sync.

---

### Task 1: Preprocess Brand Assets, Favicons & App Metadata

**Files:**

- Create: `apps/web/app/assets/brand/imperial-dalat-logo.png`
- Create: `apps/web/app/assets/brand/imperial-dalat-mark.png`
- Create: `apps/web/app/assets/brand/bw-premier-collection-light.png`
- Create: `apps/web/app/assets/brand/bw-premier-collection-dark.png`
- Create: `apps/web/app/assets/brand/bwp-premier-light.png`
- Create: `apps/web/app/assets/brand/bwp-premier-dark.png`
- Modify (overwrite): `apps/web/app/assets/favicon/favicon-16x16.png`, `favicon-32x32.png`, `favicon.ico`, `apple-touch-icon.png`
- Modify (overwrite): `apps/web/app/assets/icons/icon-180x180.png`, `icon-512x512.png`
- Modify (overwrite): `apps/web/public/favicon/android-chrome-192x192.png`, `android-chrome-512x512.png`
- Modify (overwrite): `apps/web/public/icons/icon-192x192.png`, `icon-348x348.png`, `icon-512x512.png`
- Modify (overwrite): `apps/web/public/plane-logos/plane-mobile-pwa.png`
- Modify: `apps/web/public/manifest.json`, `apps/web/public/site.webmanifest.json`
- Modify: `apps/web/app/root.tsx:70-125`, `apps/web/app/layout.tsx:27-75`, `apps/web/core/components/core/page-title.tsx:17-21`

**Interfaces:**

- Consumes: Source PNGs in `Logo/2 PNG.png`, `Logo/6 PNG.png`, `Logo/aaaaaaaaaaaaaaaaaaaaaaaa.png`
- Produces: Static Vite-importable PNG assets under `apps/web/app/assets/brand/` (`?url`) and updated favicon/PWA icons at existing paths.

- [ ] **Step 1: Run a one-off Python Pillow preprocessing script to generate all 6 brand assets and 12 favicon/PWA icons**

  Algorithm requirements (must be exact):
  1. From `Logo/aaaaaaaaaaaaaaaaaaaaaaaa.png` (250×217 RGBA):
     - `imperial-dalat-logo.png`: trim transparent borders to `getbbox()` + 2px transparent padding.
     - `imperial-dalat-mark.png`: detect the horizontal gap row of zero-alpha pixels separating the top gold crown/laurel `"I"` crest from the bottom `"Imperial Dalat"` wordmark (scan rows from bottom up to find the empty band around y≈165–180), crop only the crest above that band, trim to `getbbox()` + 2px padding.
  2. From `Logo/2 PNG.png` (2560×1978 RGBA, pure black):
     - Trim to `getbbox()`, resize proportionally to height `128px` (Lanczos) + 4px transparent margin → `bw-premier-collection-light.png`.
     - Clone alpha channel with RGB `#F4F4F5` (244, 244, 245) → `bw-premier-collection-dark.png`.
  3. From `Logo/6 PNG.png` (2560×1978 RGBA, red oval on left + white `"PREMIER BEST WESTERN"` text on right):
     - Trim to `getbbox()`, resize proportionally to height `128px` (Lanczos) + 4px transparent margin → `bwp-premier-dark.png`.
     - For `bwp-premier-light.png`: find the rightmost x-coordinate `oval_max_x` of the red pixels (`R > 110` and `R - G > 40` and `R - B > 40` and `A > 50`). For every pixel with `x > oval_max_x + 2` and `A > 0` where pixel is near-white/neutral-light (or preserve existing red accent hairline if any, recoloring neutral/light pixels where `R - G < 25` and luminance `> 120` to dark charcoal `#1F2937` `(31, 41, 55)` while keeping original `A`), leaving all pixels at `x <= oval_max_x + 2` (the entire red oval + interior white `"BWP"` letters) 100% untouched.
  4. From `imperial-dalat-mark.png`, generate centered square icons with Lanczos resampling:
     - Transparent square canvas (`8%` padding): `favicon-16x16.png` (16×16), `favicon-32x32.png` (32×32), `favicon.ico` (16, 32, 48), `android-chrome-192x192.png` (192×192), `android-chrome-512x512.png` (512×512), `icon-192x192.png` (192×192), `icon-348x348.png` (348×348), `icon-512x512.png` (512×512), `plane-mobile-pwa.png` (512×512).
     - Clean `#FFFFFF` square canvas (`12%` padding): `apple-touch-icon.png` (180×180), `apps/web/app/assets/icons/icon-180x180.png` (180×180), `apps/web/app/assets/icons/icon-512x512.png` (512×512).

- [ ] **Step 2: Run automated Pillow verification assertions + visually inspect generated PNGs**

  Run a Python assertion script verifying:
  - All 6 brand files exist, have compact aspect ratios (no 2560px padding left), height `<= 220px`.
  - In `bwp-premier-light.png`: left side (`x <= oval_max_x`) still contains `> 500` red pixels AND `> 200` interior white `"BWP"` pixels (`R,G,B > 200`); right side (`x > oval_max_x + 4`) has `0` pure-white pixels (`R,G,B > 200, A > 128`) and `> 500` dark charcoal pixels (`R,G,B < 80, A > 128`).
  - In `bw-premier-collection-dark.png`: `0` dark pixels (`R,G,B < 80, A > 128`) and `> 500` light pixels (`R,G,B > 200, A > 128`).
  - `imperial-dalat-mark.png` height is strictly less than `imperial-dalat-logo.png` height (confirming bottom wordmark was cleanly separated).
  - All 12 favicon/PWA files match expected pixel dimensions.
  - Visually inspect `bwp-premier-light.png`, `bw-premier-collection-light.png`, `imperial-dalat-logo.png`, and `imperial-dalat-mark.png` with `read_file`.

- [ ] **Step 3: Update manifests, HTML metadata & fallback page title from `"Plane"` to `"BWP Notebook"`**
  - `apps/web/public/manifest.json`: `"name": "BWP Notebook"`, `"short_name": "BWP Notebook"`.
  - `apps/web/public/site.webmanifest.json`: `"name": "BWP Notebook"`, `"short_name": "BWP Notebook"`, `"description": "BWP Notebook - Sổ tay công việc"`.
  - `apps/web/app/root.tsx`: `application-name` → `"BWP Notebook"`, `apple-mobile-web-app-title` → `"BWP Notebook"`, `og:image:alt` & `twitter:image:alt` → `"BWP Notebook - Sổ tay công việc"`.
  - `apps/web/app/layout.tsx`: same meta updates + title `"BWP Notebook - Sổ tay công việc"`.
  - `apps/web/core/components/core/page-title.tsx`: fallback `document.title` → `"BWP Notebook - Sổ tay công việc"`.

- [ ] **Step 4: Commit Task 1**

  ```bash
  git add apps/web/app/assets/brand apps/web/app/assets/favicon apps/web/app/assets/icons apps/web/public/favicon apps/web/public/icons apps/web/public/plane-logos apps/web/public/manifest.json apps/web/public/site.webmanifest.json apps/web/app/root.tsx apps/web/app/layout.tsx apps/web/core/components/core/page-title.tsx
  git commit -m "feat(branding): add theme-aware BWP/Imperial Dalat assets, favicons, and app metadata"
  ```

---

### Task 2: Pure Branding & Sign-In-Only Helpers with Vitest Unit Tests (`@plane/utils`)

**Files:**

- Create: `packages/utils/src/branding.ts`
- Create: `packages/utils/src/__tests__/branding.test.ts`
- Modify: `packages/utils/src/index.ts:1-42`

**Interfaces:**

- Consumes: none
- Produces (exported from `@plane/utils`):
  - `export type TCopyrightNoticeParts = { prefix: string; author: string; fullText: string; year: number };`
  - `export function getCopyrightNoticeParts(date?: Date): TCopyrightNoticeParts`
  - `export type TSignInOnlyEmailDecision = "password" | "unique_code" | "reject_not_found";`
  - `export function resolveSignInOnlyEmailCheck(response: { existing: boolean; status?: string | null }): TSignInOnlyEmailDecision`

- [ ] **Step 1: Write failing Vitest unit tests in `packages/utils/src/__tests__/branding.test.ts`**

  ```ts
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
  ```

- [ ] **Step 2: Run test to verify it fails**

  Run: `pnpm --filter=@plane/utils test`
  Expected: FAIL (`Cannot find module '../branding'`).

- [ ] **Step 3: Implement `packages/utils/src/branding.ts` and export it from `packages/utils/src/index.ts`**

  Implement `getCopyrightNoticeParts(date = new Date())` and `resolveSignInOnlyEmailCheck(response)` with exact exported types and add `export * from "./branding";` to `packages/utils/src/index.ts`.

- [ ] **Step 4: Run tests, typecheck, lint & build `@plane/utils`**

  Run: `pnpm --filter=@plane/utils test && pnpm --filter=@plane/utils check:types && pnpm --filter=@plane/utils check:lint && pnpm --filter=@plane/utils build`
  Expected: PASS (all tests green, dist built).

- [ ] **Step 5: Commit Task 2**

  ```bash
  git add packages/utils/src/branding.ts packages/utils/src/__tests__/branding.test.ts packages/utils/src/index.ts
  git commit -m "feat(utils): add dynamic copyright notice and sign-in-only email check helpers"
  ```

---

### Task 3: Auth Localization Keys (`@plane/i18n`) & Optional Localization Props (`@plane/ui`)

**Files:**

- Modify: `packages/i18n/src/locales/en/auth.json:209-369`
- Modify: `packages/i18n/src/locales/vi-VN/auth.json:209-369`
- Modify: `packages/ui/src/oauth/oauth-options.tsx:19-65`
- Modify: `packages/ui/src/form-fields/password/helper.tsx:15-51`
- Modify: `packages/ui/src/form-fields/password/indicator.tsx:13-81`

**Interfaces:**

- Consumes: `E_PASSWORD_STRENGTH` (`@plane/constants`), `getPasswordCriteria` (`@plane/utils`)
- Produces:
  - New i18n keys in both `en/auth.json` and `vi-VN/auth.json` (typed automatically after `generate:types`):
    - `auth.common.or`: `"or"` / `"hoặc"`
    - `auth.common.oauth_with_provider`: `"{action} with {provider}"` / `"{action} với {provider}"`
    - `auth.common.no_auth_methods.header`: `"No authentication methods available"` / `"Chưa cấu hình phương thức đăng nhập"`
    - `auth.common.no_auth_methods.sub_header`: `"Please contact your administrator to enable authentication for your instance."` / `"Vui lòng liên hệ quản trị viên để bật phương thức đăng nhập cho hệ thống."`
    - `auth.common.password.errors.too_short`: `"Password is too short"` / `"Mật khẩu quá ngắn"`
    - `auth.common.password.criteria.length`: `"Min 8 characters"` / `"Tối thiểu 8 ký tự"`
    - `auth.common.password.criteria.uppercase`: `"Min 1 upper-case letter"` / `"Ít nhất 1 chữ in hoa"`
    - `auth.common.password.criteria.lowercase`: `"Min 1 lower-case letter"` / `"Ít nhất 1 chữ thường"`
    - `auth.common.password.criteria.number`: `"Min 1 number"` / `"Ít nhất 1 chữ số"`
    - `auth.common.password.criteria.special`: `"Min 1 special character"` / `"Ít nhất 1 ký tự đặc biệt"`
    - `auth.sign_in.welcome_header`: `"Welcome back."` / `"Chào mừng trở lại"`
    - `auth.sign_in.welcome_sub_header`: `"Sign in to BWP Notebook to manage your work."` / `"Đăng nhập vào BWP Notebook để quản lý công việc."`
  - Update `auth.common.new_to_plane` in `vi-VN/auth.json` to `"Lần đầu sử dụng BWP Notebook?"`.
  - `OAuthOptionsProps`: add optional `dividerText?: string` (defaults to `"or"`).
  - `PasswordStrengthIndicatorProps`: add optional `labels?: { strengthMessages?: Partial<Record<E_PASSWORD_STRENGTH, string>>; criteriaLabels?: Partial<Record<string, string>> }` (defaults preserve existing English messages).

- [ ] **Step 1: Add matching auth translation keys to `packages/i18n/src/locales/en/auth.json` and `packages/i18n/src/locales/vi-VN/auth.json`**

  Ensure exact nested structure under `"auth"` with zero collisions or path conflicts.

- [ ] **Step 2: Rebuild `@plane/i18n` and verify sync/types**

  Run: `pnpm --filter=@plane/i18n build && pnpm --filter=@plane/i18n run sync:check`
  Expected: Build succeeds (types regenerated), `sync:check` reports 0 collisions, 0 path conflicts, and `vi-VN` has 0 missing keys for all newly added auth keys.

- [ ] **Step 3: Add backward-compatible localization props to `OAuthOptions` and `PasswordStrengthIndicator` in `packages/ui`**
  - In `packages/ui/src/oauth/oauth-options.tsx`: add `dividerText = "or"` to `OAuthOptionsProps` and render `{dividerText}` on line 59.
  - In `packages/ui/src/form-fields/password/helper.tsx`: allow `getStrengthInfo(strength, customMessages?: Partial<Record<E_PASSWORD_STRENGTH, string>>)` to override `message` while retaining color/fragment logic.
  - In `packages/ui/src/form-fields/password/indicator.tsx`: accept optional `labels?: { strengthMessages?: Partial<Record<E_PASSWORD_STRENGTH, string>>; criteriaLabels?: Partial<Record<string, string>> }`, pass `labels?.strengthMessages` to `getStrengthInfo`, and render `labels?.criteriaLabels?.[criterion.key] ?? criterion.label`.

- [ ] **Step 4: Typecheck, lint & build `@plane/ui`**

  Run: `pnpm --filter=@plane/ui check:types && pnpm --filter=@plane/ui check:lint && pnpm --filter=@plane/ui build`
  Expected: PASS.

- [ ] **Step 5: Commit Task 3**

  ```bash
  git add packages/i18n/src/locales/en/auth.json packages/i18n/src/locales/vi-VN/auth.json packages/i18n/src/types/keys.generated.ts packages/ui/src/oauth/oauth-options.tsx packages/ui/src/form-fields/password/helper.tsx packages/ui/src/form-fields/password/indicator.tsx
  git commit -m "feat(i18n,ui): add Vietnamese auth keys and optional localization props for auth widgets"
  ```

---

### Task 4: Create `BrandLogo`, Update `LogoSpinner` & Replace All Plane Logos in `apps/web`

**Files:**

- Create: `apps/web/core/components/common/brand-logo.tsx`
- Modify: `apps/web/core/components/common/logo-spinner.tsx:1-22`
- Modify: `apps/web/core/components/auth-screens/header.tsx:12,76`
- Modify: `apps/web/core/components/onboarding/header.tsx:9,86`
- Modify: `apps/web/core/components/onboarding/tour/root.tsx:11,98`
- Modify: `apps/web/core/components/instance/not-ready-view.tsx:10,13,36,40`
- Modify: `apps/web/app/(all)/create-workspace/page.tsx:13,68`
- Modify: `apps/web/app/(all)/invitations/page.tsx:18,120`
- Modify: `apps/web/core/layouts/auth-layout/workspace-wrapper.tsx:16,170,190`
- Modify: `apps/web/core/components/global/product-updates/footer.tsx:11,72`

**Interfaces:**

- Consumes: `@/app/assets/brand/imperial-dalat-logo.png?url`, `@/app/assets/brand/imperial-dalat-mark.png?url` (Task 1)
- Produces:
  - `export type TBrandLogoProps = { variant?: "full" | "mark"; className?: string; alt?: string };`
  - `export function BrandLogo({ variant = "full", className, alt = "Imperial Dalat" }: TBrandLogoProps)`

- [ ] **Step 1: Create `apps/web/core/components/common/brand-logo.tsx`**

  Import both `imperialDalatLogo` (`?url`) and `imperialDalatMark` (`?url`), pick source by `variant`, render `<img src={src} alt={alt} className={cn("h-9 w-auto object-contain", className)} />`.

- [ ] **Step 2: Replace Plane spinner GIFs in `apps/web/core/components/common/logo-spinner.tsx`**

  Replace `LogoSpinnerDark`/`LogoSpinnerLight` GIF imports with `BrandLogo` (`<BrandLogo className="h-10 w-auto animate-pulse sm:h-12" />`) so loading states display the Imperial Dalat logo smoothly in both Light and Dark themes.

- [ ] **Step 3: Replace all 8 `PlaneLockup` / `PlaneLogo` call sites in `apps/web`**
  - `apps/web/core/components/auth-screens/header.tsx`: replace `<PlaneLockup ... />` with `<BrandLogo className="h-10 w-auto sm:h-11" />`.
  - `apps/web/core/components/onboarding/header.tsx`: replace `<PlaneLockup ... />` with `<BrandLogo className="h-9 w-auto" />`.
  - `apps/web/core/components/onboarding/tour/root.tsx`: replace `<PlaneLockup ... />` with `<BrandLogo className="h-14 w-auto" />`.
  - `apps/web/core/components/instance/not-ready-view.tsx`: replace `<PlaneLockup ... />` with `<BrandLogo className="h-10 w-auto" />`, replace `<img src={GradientLogo} ... />` with `<BrandLogo className="h-24 w-auto" />`, remove unused `GradientLogo` & `PlaneLockup` imports.
  - `apps/web/app/(all)/create-workspace/page.tsx`: replace `<PlaneLogo ... />` with `<BrandLogo className="h-10 w-auto" />`.
  - `apps/web/app/(all)/invitations/page.tsx`: replace `<PlaneLogo ... />` with `<BrandLogo className="h-10 w-auto" />`.
  - `apps/web/core/layouts/auth-layout/workspace-wrapper.tsx`: replace `<PlaneLogo ... />` with `<BrandLogo className="h-10 w-auto" />` and update `alt="Plane logo"` on line 190 to `alt="Workspace unavailable"`.
  - `apps/web/core/components/global/product-updates/footer.tsx`: replace `<PlaneLogo ... />` with `<BrandLogo variant="mark" className="h-4 w-auto" />` (preserving all existing modal links and structure).

- [ ] **Step 4: Verify zero remaining `PlaneLogo`/`PlaneLockup` usages in `apps/web` & check types/lint**

  Run: `git grep -n -E "PlaneLogo|PlaneLockup" apps/web` (Expected: 0 matches / exit code 1)
  Run: `pnpm --filter=web check:types && pnpm --filter=web check:lint`
  Expected: PASS.

- [ ] **Step 5: Commit Task 4**

  ```bash
  git add apps/web/core/components/common/brand-logo.tsx apps/web/core/components/common/logo-spinner.tsx apps/web/core/components/auth-screens/header.tsx apps/web/core/components/onboarding/header.tsx apps/web/core/components/onboarding/tour/root.tsx apps/web/core/components/instance/not-ready-view.tsx "apps/web/app/(all)/create-workspace/page.tsx" "apps/web/app/(all)/invitations/page.tsx" apps/web/core/layouts/auth-layout/workspace-wrapper.tsx apps/web/core/components/global/product-updates/footer.tsx
  git commit -m "feat(branding): replace all Plane logos and loading spinner in web with Imperial Dalat logo"
  ```

---

### Task 5: Overhaul Login Screen — Brand Logos, Full Vietnamese Localization, Hide Terms & Disable Sign Up

**Files:**

- Modify: `apps/web/core/components/auth-screens/footer.tsx:1-45`
- Modify: `apps/web/core/components/auth-screens/header.tsx:1-82`
- Modify: `apps/web/core/components/account/auth-forms/auth-header.tsx:1-124`
- Modify: `apps/web/core/components/account/auth-forms/auth-root.tsx:1-158`
- Modify: `apps/web/core/components/account/auth-forms/form-root.tsx:52-91`
- Modify: `apps/web/core/components/account/auth-forms/password.tsx:99-105,305-309`
- Modify: `apps/web/core/components/account/auth-forms/forgot-password.tsx:81-86`
- Modify: `apps/web/core/components/account/auth-forms/reset-password.tsx:100-104,160-165`
- Modify: `apps/web/core/components/account/auth-forms/set-password.tsx:112-116,163-167`
- Modify: `apps/web/core/hooks/oauth/core.tsx:21-88`
- Modify: `apps/web/helpers/authentication.helper.tsx:112-445`
- Modify: `apps/web/app/(all)/sign-up/page.tsx:1-25`

**Interfaces:**

- Consumes:
  - Brand PNG assets from Task 1 (`bw-premier-collection-{light,dark}.png?url`, `bwp-premier-{light,dark}.png?url`, `imperial-dalat-logo.png?url`)
  - `resolveSignInOnlyEmailCheck` from `@plane/utils` (Task 2)
  - New i18n keys from `@plane/i18n` & optional props on `OAuthOptions` / `PasswordStrengthIndicator` from `@plane/ui` (Task 3)
  - `BrandLogo` from Task 4
- Produces: Fully Vietnamese, sign-in-only authentication screens with the 3 brand logos replacing Plane's customer logos.

- [ ] **Step 1: Replace partner logos in `apps/web/core/components/auth-screens/footer.tsx`**
  - Remove `AccentureLogo`, `DolbyLogo`, `SonyLogo`, `ZerodhaLogo` and remove `"Join 10,000+ teams building with Plane"`.
  - Render the 3 brand logos from `apps/web/app/assets/brand/`:
    1. `bw-premier-collection`: `<img src={bwCollectionLight} alt="BW Premier Collection" className="block h-9 w-auto object-contain sm:h-10 dark:hidden" />` + `<img src={bwCollectionDark} alt="BW Premier Collection" className="hidden h-9 w-auto object-contain sm:h-10 dark:block" />`
    2. `bwp-premier`: `<img src={bwpPremierLight} alt="Best Western Premier" className="block h-8 w-auto object-contain sm:h-9 dark:hidden" />` + `<img src={bwpPremierDark} alt="Best Western Premier" className="hidden h-8 w-auto object-contain sm:h-9 dark:block" />`
    3. `imperial-dalat`: `<img src={imperialDalatLogo} alt="Imperial Dalat" className="h-11 w-auto object-contain sm:h-12" />`
  - Layout: centered responsive row `flex w-full flex-wrap items-center justify-center gap-x-8 gap-y-4 px-4 pb-6 sm:gap-x-12`.

- [ ] **Step 2: Hide Sign Up link & localize page title in `apps/web/core/components/auth-screens/header.tsx`**
  - Fix `pageTitle` for `SIGN_IN` to `t("auth.common.login")`.
  - Update `<PageHead title={`${pageTitle} - BWP Notebook`} />`.
  - Do not pass/render the `additionalAction` sign-up link block (`"Lần đầu sử dụng Plane? Sign up"`) on `EAuthModes.SIGN_IN` (remove unused `useInstance` / `enableSignUpConfig` / `AUTH_TRACKER_ELEMENTS` if no longer referenced so `oxlint` stays clean).

- [ ] **Step 3: Redirect `/sign-up` to `/` in `apps/web/app/(all)/sign-up/page.tsx`**

  Replace `<AuthBase authType={EAuthModes.SIGN_UP} />` with `<Navigate to="/" replace />` from `react-router`.

- [ ] **Step 4: Block silent sign-up switch in `apps/web/core/components/account/auth-forms/form-root.tsx`**

  In `handleEmailVerification`: call `resolveSignInOnlyEmailCheck(response)` from `@plane/utils`:
  - `"unique_code"` → `setAuthStep(EAuthSteps.UNIQUE_CODE); generateEmailUniqueCode(data.email); setIsExistingEmail(true);`
  - `"password"` → `setAuthStep(EAuthSteps.PASSWORD); setIsExistingEmail(true);`
  - `"reject_not_found"` → `setErrorInfo(authErrorHandler(EAuthenticationErrorCodes.USER_DOES_NOT_EXIST, data.email)); setIsExistingEmail(false);` (stay on `EAuthSteps.EMAIL`, never switch to `EAuthModes.SIGN_UP`).
  - Also update `handleEmailClear` to always route to `"/"`.

- [ ] **Step 5: Localize auth headers, hide `TermsAndConditions`, localize OAuth & password forms**
  - `apps/web/core/components/account/auth-forms/auth-header.tsx`: replace hardcoded `Titles` and invitation subHeaders with `t("auth.sign_in.welcome_header")`, `t("auth.sign_in.welcome_sub_header")`, `t("auth.sign_in.header.label")`, `t("auth.sign_up.header.label")`.
  - `apps/web/core/components/account/auth-forms/auth-root.tsx`:
    - Remove `<TermsAndConditions authType={authMode} />` and its import.
    - Localize `noAuthMethodsAvailable` with `t("auth.common.no_auth_methods.header")` and `t("auth.common.no_auth_methods.sub_header")`.
    - Localize `oAuthActionText` with `t("auth.common.login")` and pass `dividerText={t("auth.common.or")}` to `<OAuthOptions />`.
  - `apps/web/core/hooks/oauth/core.tsx`: use `useTranslation()` with `t("auth.common.oauth_with_provider", { action: oauthActionText, provider: "Google" | "GitHub" | "GitLab" | "Gitea" })`.
  - `apps/web/core/components/account/auth-forms/password.tsx`: replace hardcoded `"Create account"` with `t("auth.common.create_account")`, and pass localized `labels` to `<PasswordStrengthIndicator />`.
  - `apps/web/core/components/account/auth-forms/forgot-password.tsx`: replace `AuthFormHeader` hardcoded title/description with `t("auth.forgot_password.title")` and `t("auth.forgot_password.description")`.
  - `apps/web/core/components/account/auth-forms/reset-password.tsx` and `set-password.tsx`: replace `AuthFormHeader` hardcoded title/description with `t("auth.reset_password.title")`/`t("auth.reset_password.description")` and `t("auth.set_password.title")`/`t("auth.set_password.description")`, and pass localized `labels` to `<PasswordStrengthIndicator />`.

- [ ] **Step 6: Localize all auth error banner messages in `apps/web/helpers/authentication.helper.tsx`**

  Translate every `title` and `message` in `errorCodeMessages` to clean, natural Vietnamese, including:
  - `USER_DOES_NOT_EXIST`: `"Không tìm thấy tài khoản. Vui lòng kiểm tra lại hoặc liên hệ quản trị viên."` (no `"Create one"` sign-up link).
  - `AUTHENTICATION_FAILED_SIGN_IN`: `"Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin và thử lại."`
  - `INVALID_PASSWORD`: `"Mật khẩu không đúng. Vui lòng thử lại."`
  - `INVALID_EMAIL` / `INVALID_EMAIL_SIGN_IN`: `"Tên người dùng hoặc email không hợp lệ. Vui lòng thử lại."`
  - `SIGNUP_DISABLED`: `"Tính năng đăng ký đã bị tắt. Vui lòng liên hệ quản trị viên."`
  - `USER_ACCOUNT_DEACTIVATED`, `RATE_LIMIT_EXCEEDED`, `EXPIRED_MAGIC_CODE_*`, `INVALID_MAGIC_CODE_*`, `INVALID_PASSWORD_TOKEN`, `EXPIRED_PASSWORD_TOKEN`, and all remaining error codes + fallback (`"Lỗi"` / `"Đã xảy ra lỗi. Vui lòng thử lại."`).

- [ ] **Step 7: Verify zero stray English login strings & check types/lint**

  Run: `git grep -n -E "Work in all dimensions|Welcome back to Plane|Join 10,000|ZerodhaLogo|TermsAndConditions|Create one" apps/web/core/components/auth-screens apps/web/core/components/account/auth-forms apps/web/helpers/authentication.helper.tsx`
  Expected: 0 matches (exit code 1).
  Run: `pnpm --filter=web check:types && pnpm --filter=web check:lint`
  Expected: PASS.

- [ ] **Step 8: Commit Task 5**

  ```bash
  git add apps/web/core/components/auth-screens/footer.tsx apps/web/core/components/auth-screens/header.tsx apps/web/core/components/account/auth-forms/ apps/web/core/hooks/oauth/core.tsx apps/web/helpers/authentication.helper.tsx "apps/web/app/(all)/sign-up/page.tsx"
  git commit -m "feat(auth): replace login partner logos, localize auth flow to Vietnamese, hide terms and sign-up"
  ```

---

### Task 6: Create Reusable `CopyrightFooter` & Integrate Across All 13 Public/Fallback Pages

**Files:**

- Create: `apps/web/core/components/common/copyright-footer.tsx`
- Modify: `apps/web/core/components/auth-screens/auth-base.tsx`
- Modify: `apps/web/app/(all)/accounts/forgot-password/page.tsx`
- Modify: `apps/web/app/(all)/accounts/reset-password/page.tsx`
- Modify: `apps/web/app/(all)/accounts/set-password/page.tsx`
- Modify: `apps/web/app/(all)/create-workspace/page.tsx`
- Modify: `apps/web/app/(all)/invitations/page.tsx`
- Modify: `apps/web/app/(all)/workspace-invitations/page.tsx`
- Modify: `apps/web/app/(all)/onboarding/page.tsx`
- Modify: `apps/web/core/components/instance/not-ready-view.tsx`
- Modify: `apps/web/core/components/instance/maintenance-view.tsx`
- Modify: `apps/web/core/layouts/auth-layout/workspace-wrapper.tsx`
- Modify: `apps/web/app/not-found.tsx`
- Modify: `apps/web/app/error/prod.tsx`

**Interfaces:**

- Consumes: `cn`, `getCopyrightNoticeParts` from `@plane/utils` (Task 2)
- Produces: `export function CopyrightFooter({ className }: { className?: string })`

- [ ] **Step 1: Create `apps/web/core/components/common/copyright-footer.tsx`**

  Use `getCopyrightNoticeParts()` so the year updates dynamically. Exact markup & styling:

  ```tsx
  export function CopyrightFooter({ className }: { className?: string }) {
    const { prefix, author } = getCopyrightNoticeParts();

    return (
      <footer
        className={cn(
          "mt-auto flex w-full shrink-0 items-center justify-center border-t border-subtle bg-transparent px-4 py-4 text-center sm:py-5",
          className
        )}
      >
        <p className="font-body text-13 leading-normal font-normal text-tertiary">
          {prefix}
          <span className="font-semibold text-secondary transition-colors duration-200 hover:text-primary">
            {author}
          </span>
        </p>
      </footer>
    );
  }
  ```

- [ ] **Step 2: Integrate `<CopyrightFooter />` into auth & account pages (non-fixed flex bottom)**

  Update outer scroll wrappers so short pages keep the footer at the viewport bottom (`min-h-full` or `h-screen overflow-y-auto flex flex-col`, main content `flex-1`, and footer edge-to-edge without `pb-10` pushing it awkwardly off the bottom edge):
  - `apps/web/core/components/auth-screens/auth-base.tsx`: outer `relative z-10 flex h-screen w-screen flex-col overflow-x-hidden overflow-y-auto`, inner content wrapper `flex w-full flex-1 flex-col items-center px-8 pt-6 pb-6` holding `<AuthHeader />`, `<AuthRoot />`, `<AuthFooter />`, followed by `<CopyrightFooter />`.
  - `apps/web/app/(all)/accounts/forgot-password/page.tsx`: same flex-column structure with `<CopyrightFooter />`.
  - `apps/web/app/(all)/accounts/reset-password/page.tsx`: same flex-column structure with `<CopyrightFooter />`.
  - `apps/web/app/(all)/accounts/set-password/page.tsx`: same flex-column structure with `<CopyrightFooter />`.

- [ ] **Step 3: Integrate `<CopyrightFooter />` into non-workspace & public fallback pages**

  Ensure each renders `<CopyrightFooter />` exactly once at the bottom of its flex column (`flex min-h-full flex-col` inside `h-full overflow-y-auto`, preserving existing content and responsive layouts):
  - `apps/web/app/(all)/create-workspace/page.tsx`
  - `apps/web/app/(all)/invitations/page.tsx`
  - `apps/web/app/(all)/workspace-invitations/page.tsx`
  - `apps/web/app/(all)/onboarding/page.tsx`
  - `apps/web/core/components/instance/not-ready-view.tsx`
  - `apps/web/core/components/instance/maintenance-view.tsx`
  - `apps/web/core/layouts/auth-layout/workspace-wrapper.tsx` (both `Workspace not found` and `Not Authorized!` branches)
  - `apps/web/app/not-found.tsx`
  - `apps/web/app/error/prod.tsx`

- [ ] **Step 4: Verify integration count, types & lint**

  Run: `git grep -n "<CopyrightFooter" apps/web`
  Expected: Exactly 14 occurrences across the 13 files (2 branches in `workspace-wrapper.tsx`, 1 in each of the other 12 files), 0 occurrences inside `/[workspaceSlug]/(projects)` or `/settings/profile`.
  Run: `pnpm --filter=web check:types && pnpm --filter=web check:lint`
  Expected: PASS.

- [ ] **Step 5: Commit Task 6**

  ```bash
  git add apps/web/core/components/common/copyright-footer.tsx apps/web/core/components/auth-screens/auth-base.tsx "apps/web/app/(all)/accounts/" "apps/web/app/(all)/create-workspace/page.tsx" "apps/web/app/(all)/invitations/page.tsx" "apps/web/app/(all)/workspace-invitations/page.tsx" "apps/web/app/(all)/onboarding/page.tsx" apps/web/core/components/instance/not-ready-view.tsx apps/web/core/components/instance/maintenance-view.tsx apps/web/core/layouts/auth-layout/workspace-wrapper.tsx apps/web/app/not-found.tsx apps/web/app/error/prod.tsx
  git commit -m "feat(footer): add minimalist reusable CopyrightFooter across all public and fallback pages"
  ```

---

### Task 7: Full Verification, Production Build, Responsive Light/Dark Visual Audit & Bundle Sync

**Files:**

- Sync: `custom_frontend/build/client` (built from `apps/web/build/client`)

**Interfaces:**

- Consumes: All deliverables from Tasks 1–6
- Produces: Verified passing test/lint/typecheck/build suite, live browser responsive screenshots/checks (Light + Dark across desktop/tablet/mobile), and updated `custom_frontend/build/client`.

- [ ] **Step 1: Run all workspace tests, typechecks, lint, and formatting checks**

  Run:

  ```bash
  pnpm --filter=@plane/utils test
  pnpm --filter=@plane/i18n run sync:check
  pnpm --filter=@plane/i18n check:types
  pnpm --filter=@plane/utils check:types
  pnpm --filter=@plane/ui check:types
  pnpm --filter=web check:types
  pnpm --filter=@plane/utils check:lint
  pnpm --filter=@plane/ui check:lint
  pnpm --filter=web check:lint
  ```

  Expected: All commands exit 0 with zero errors.

- [ ] **Step 2: Build `apps/web` production client bundle**

  Run: `pnpm --filter=web build`
  Expected: Exits 0 and emits `apps/web/build/client/index.html` and hashed brand assets under `apps/web/build/client/assets/`.

- [ ] **Step 3: Visually verify rendered app in real browser across Desktop, Tablet, Mobile and Light/Dark modes**

  Start `apps/web` dev/preview server locally on port 3000 (`pnpm --filter=web dev` or `npx serve -s apps/web/build/client -l 3000`) and inspect via browser subagent:
  - Routes: `/`, `/sign-up` (confirm immediate redirect to `/`), `/accounts/forgot-password`, `/nonexistent-route-404`.
  - Viewports: Desktop `1440×900`, Tablet `768×1024`, Mobile `375×667`.
  - Themes: Light (`data-theme="light"`) and Dark (`data-theme="dark"`).
  - Verify on every check:
    1. Top-left displays Imperial Dalat logo (no Plane logo); no Sign Up link top-right; Vietnamese heading/inputs/button; no Terms & Conditions block.
    2. Bottom brand row shows all 3 logos (`BW Premier Collection`, `BWP Premier` with intact red oval + dark text on light / white text on dark, `Imperial Dalat`) crisp and uncropped.
    3. `CopyrightFooter` renders exact `Copyright © 2026 — Website by IT Leon`, `13px`, weight `400`/`600`, `1px` top border, centered, transparent background, `position: static` (NOT `fixed`), anchored at viewport bottom on short pages, zero duplicate `<footer>` elements, zero horizontal scrollbar.
  - Stop the local preview server once verified.

- [ ] **Step 4: Sync `custom_frontend/build/client` with `apps/web/build/client` and commit**

  Replace `custom_frontend/build/client` cleanly from `apps/web/build/client` (matching repo convention from commit `93dbafa98`) and commit:

  ```bash
  git add custom_frontend/build/client
  git commit -m "build(deploy): sync custom_frontend bundle with branding, Vietnamese login, and copyright footer"
  ```
