# Design Spec: BWP Notebook Branding, Vietnamese Login Overhaul & Minimalist Copyright Footer

- **Date:** 2026-12-02
- **Status:** Ready for Approval
- **Scope:** `apps/web`, `packages/i18n`, `packages/ui` (backward-compatible optional localization props only), `packages/utils` (unit tests for pure auth/branding helpers)

---

## 1. Intent & Why

BWP Notebook is an internal work-management application built on Plane CE v1.4.2 for **Imperial Dalat / Best Western Premier**. Currently, unauthenticated and shell screens still expose upstream Plane branding (`PlaneLockup`, `PlaneLogo`, `LogoSpinner` GIF, favicons, PWA manifests), third-party Plane customer logos (Zerodha, Sony, Dolby, Accenture), mixed English copy on the login flow, a `plane.so` Terms/Privacy notice, and a visible public Sign Up affordance.

This change completes the front-end brand identity for Imperial Dalat / Best Western Premier, ensures staff see a fully Vietnamese, sign-in-only entry experience, and adds a refined, understated developer copyright footer (`Copyright © 2026 — Website by IT Leon`) across all public and non-workspace pages.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals

1. **Replace Login Partner Logos:** Remove `"Join 10,000+ teams building with Plane"` and the 4 Plane customer logos (Zerodha, Sony, Dolby, Accenture) on the login screen; replace them with the brand logos from `Logo/` (`2 PNG.png`, `6 PNG.png`, `aaaaaaaaaaaaaaaaaaaaaaaa.png`) tightly trimmed and adapted for both Light and Dark themes.
2. **Replace All Plane Logos with Imperial Dalat Logo (Logo #3):** Replace all `PlaneLockup`, `PlaneLogo`, `LogoSpinner`, browser favicons, and PWA icons/names in `apps/web` with the 3rd logo (`Logo/aaaaaaaaaaaaaaaaaaaaaaaa.png` — Imperial Dalat gold crest & wordmark).
3. **Full Vietnamese Localization of Login & Auth Flow:** Translate all remaining hardcoded English strings on the login and password-recovery flows (headings, subheadings, page titles, auth error banners, OAuth buttons/divider if enabled, and password-strength hints) into natural Vietnamese with no remaining references to "Plane".
4. **Hide Legal Notice & Disable Public Sign Up on the Client:** Hide `TermsAndConditions` on the login screen, hide the top-right `"Lần đầu sử dụng Plane? Sign up"` action, redirect `/sign-up` (and legacy signup redirects) to `/`, and prevent `AuthFormRoot` from switching a sign-in attempt into sign-up mode when an unknown email/username is entered.
5. **Minimalist Reusable Copyright Footer:** Build a reusable global `CopyrightFooter` component displaying `Copyright © {currentYear} — Website by IT Leon` meeting every design and technical requirement, rendered consistently at the bottom of all public/fallback/non-workspace pages without `fixed` positioning and without duplicate copyright sections.

### Non-Goals

- Modifying `apps/admin` or `apps/space` (`docker-compose.prod.yml` currently runs stock upstream images for `admin` and `space`; only `apps/web` is mounted via `./custom_frontend/build/client`).
- Modifying backend Django API endpoints or authentication policies (`apps/api` / `custom_backend`).
- Translating unrelated authenticated workspace modules outside the auth/login/branding scope.
- Adding the copyright footer inside the full-viewport `h-screen` logged-in workspace shell (`/[workspaceSlug]/...`) or standalone authenticated profile shell (`/settings/profile/...`), to preserve vertical screen real estate for the Excel-like work items spreadsheet and app panels.
- Replacing user-uploaded `WorkspaceLogo` avatars or project emoji/icon `Logo` pickers.
- Adding new npm/pnpm dependencies or modifying `pnpm-lock.yaml`.

### Anti-Goals (Failure Conditions)

- **Invisible or low-contrast logos in Light or Dark mode:** Rendering raw `Logo/6 PNG.png` (white text) on a white Light-mode background, or raw `Logo/2 PNG.png` (pure black text) on a dark Dark-mode background, or using CSS `invert()` on `6 PNG.png` (which turns the BWP red oval cyan).
- **Tiny padded logos or illegible 16px favicons:** Rendering raw 2560×1978 PNGs without cropping transparent whitespace margins, or shrinking full crest + bottom `"Imperial Dalat"` text to 16×16 where the text turns into an illegible smear.
- **Hidden sign-up bypass via email check:** Hiding only the header link while typing a nonexistent username still flips `AuthFormRoot` into `EAuthModes.SIGN_UP` ("Create account").
- **Duplicate or fixed-position footer:** Using `position: fixed` (overlapping content on small viewports) or rendering two copyright lines on any page.
- **Excessive decoration on the footer:** Any gradients, icons, shadows, decorative flourishes, or animations beyond the 200ms hover color transition on `"IT Leon"`.

---

## 3. Constraints

- **Framework & Build:** `apps/web` (`package.json` name: `"web"`) runs React Router v7 + Vite (`build.assetsInlineLimit: 0`), MobX, Tailwind CSS v4 with `@plane/tailwind-config`, `next-themes` (`data-theme`: `light`, `dark`, `light-contrast`, `dark-contrast`, `custom`), and `@plane/i18n`.
- **Code Style, Checks & Testing (no new dependencies):** Strict TypeScript, `oxlint`, `oxfmt`, `pnpm check:lint`, `pnpm --filter=web check:types`, and `pnpm --filter=web build`. Because `apps/web` has no Vitest/Testing Library installed and CI uses `pnpm install --frozen-lockfile`, we do **not** modify `pnpm-lock.yaml`; instead we put pure testable logic (copyright year/text formatting, sign-up blocking decision, auth error mapping, i18n key completeness) into existing workspace test suites (`packages/utils` Vitest and `packages/i18n` `node:test`), and verify rendered UI visually across desktop, tablet, and mobile viewports in Light and Dark modes.
- **Production Bundle Sync:** `docker-compose.prod.yml` mounts `./custom_frontend/build/client` into `bwp_notebook_plane_web`. Building `web` (`pnpm --filter=web build`) produces `apps/web/build/client`, which can be synced to `custom_frontend/build/client` cleanly.
- **Existing Copyright/License Headers & Modal Links:** Preserve existing SPDX file headers in source files and preserve existing non-duplicate footer functionality where present (e.g., `ProductUpdatesFooter` modal links).

---

## 4. Approaches Considered

### Approach 1: Dedicated Brand Layer in `apps/web` + Preprocessed Theme-Aware Assets + Shared Public Footer _(Selected)_

- Keep `@plane/propel` clean and untouched (no base64 PNG bloat in the shared icon library; cleaner upstream merges).
- Create a centralized `BrandLogo` component in `apps/web/core/components/common/brand-logo.tsx` referencing Vite-imported static PNG assets (`?url`) with `variant="full" | "mark"`, and replace all `PlaneLockup`/`PlaneLogo` call sites in `apps/web`, plus `LogoSpinner` and favicons/PWA icons.
- Preprocess `Logo/*.png` into tightly cropped, web-sized PNG assets under `apps/web/app/assets/brand/`, generating separate Light and Dark variants where needed so brand colors (especially the BWP crimson red oval) remain accurate in both themes.
- Localize all login/auth copy via `packages/i18n` (`vi-VN` & `en`), plus tiny backward-compatible optional localization props on `@plane/ui`'s `OAuthOptions` and `PasswordStrengthIndicator` so no stray English leaks through on login or password-reset flows.
- Hide `TermsAndConditions`, hide/block Sign Up across `AuthHeader`, `/sign-up`, and `AuthFormRoot`.
- Create `CopyrightFooter` in `apps/web/core/components/common/copyright-footer.tsx` using semantic design-system tokens and place it cleanly inside the flex column of every public, fallback, and non-workspace page layout.
- **Trade-offs:** Updates 8 logo call sites in `apps/web` rather than 1 file in `@plane/propel`, but keeps JS bundles lean, preserves true brand colors across Light/Dark themes, avoids double scrollbars, and aligns directly with `apps/web` → `custom_frontend` deployment.

### Approach 2: Override `PlaneLogo` / `PlaneLockup` Directly in `@plane/propel` + Embed Footer in `DefaultLayout`

- Replace `PlaneLogo` and `PlaneLockup` inside `packages/propel/src/icons/brand/` using embedded base64 data URIs so `tsdown` bundles them for `web`, `admin`, and `space`.
- Embed `CopyrightFooter` directly inside `apps/web/core/layouts/default-layout/index.tsx`.
- **Trade-offs:** Fewer call-site edits for logos, but bloats `@plane/propel` JS dist with base64 image data, requires rebuilding `@plane/propel` on asset tweaks, and conflicts with `DefaultLayout`'s `h-screen overflow-hidden` container (which also does not wrap `create-workspace`, `invitations`, `workspace-invitations`, `onboarding`, or error/not-found pages), risking clipped content or double scrollbars.

### Why Approach 1 Was Picked

User confirmed Approach 1: lean JS bundle, accurate Light/Dark rendering of the BWP red/white logo without CSS filter distortion, clean flex-bottom layout control across every public page without double scrollbars, and alignment with the repo's `apps/web` deployment model.

---

## 5. Detailed Design

### 5.1 Preprocessed Brand Assets (`apps/web/app/assets/brand/` & Favicons)

Source files in `d:\Code\nora-notebook\Logo\`:

- `2 PNG.png` (2560×1978 RGBA, content bbox `556,729,2001,1217`, 100% black pixels) — **BW Premier Collection by Best Western**
- `6 PNG.png` (2560×1978 RGBA, content bbox `637,749,1937,1125`, red oval + pure white text) — **BWP Premier Best Western**
- `aaaaaaaaaaaaaaaaaaaaaaaa.png` (250×217 RGBA, content bbox `15,10,242,217`, gold crown + laurel `"I"` crest in top ~77% and `"Imperial Dalat"` wordmark in bottom ~23%) — **Imperial Dalat (Logo #3)**

Preprocessing pipeline (one-time Python Pillow script outputting committed static assets):

1. **Crop transparent borders** tightly around `getbbox()` with minimal uniform padding (2–4px) and downsample oversized 2560px assets to crisp 2× retina web dimensions (max height ~128px, preserving aspect ratio).
2. **Generate theme-aware assets** under `apps/web/app/assets/brand/`:
   - `imperial-dalat-logo.png`: tightly cropped full logo from `aaaaaaaaaaaaaaaaaaaaaaaa.png` (crest + `"Imperial Dalat"` wordmark; gold reads clearly on both Light and Dark surfaces).
   - `imperial-dalat-mark.png`: tightly cropped **crest-only emblem** (gold crown + laurel wreath + `"I"`, excluding the bottom `"Imperial Dalat"` text row) for tiny icon slots (16px–24px) and browser favicons so it stays crisp and recognizable at small sizes. _(Our call, approved by user.)_
   - `bw-premier-collection-light.png`: cropped & resized `2 PNG.png` (dark charcoal/black text for Light mode).
   - `bw-premier-collection-dark.png`: recolored off-white (`#F4F4F5`, preserving alpha channel) version of `2 PNG.png` for Dark mode.
   - `bwp-premier-light.png`: cropped & resized `6 PNG.png` with white text pixels **to the right of the red BWP oval** recolored to dark charcoal (`#1F2937`, preserving alpha anti-aliasing and leaving the red oval + its interior white `"BWP"` lettering completely intact) so `"PREMIER / BEST WESTERN"` is crisp on light backgrounds.
   - `bwp-premier-dark.png`: cropped & resized `6 PNG.png` preserving original red oval + white text for Dark mode.
3. **Favicon & PWA Icons** (overwriting existing paths in-place so HTML links and service-worker caches stay intact):
   - Small favicons (`16×16`, `32×32`, multi-size `.ico`): generated from `imperial-dalat-mark.png` centered cleanly on a square transparent canvas for razor-sharp tab visibility.
   - Larger touch/PWA icons (`180×180`, `192×192`, `348×348`, `512×512`): generated using Lanczos resampling from `imperial-dalat-mark.png` (or full lockup where comfortably legible — builder uses crest-only `imperial-dalat-mark.png` with comfortable safe-zone padding on a clean light `#FFFFFF` background for maskable/Apple touch icons and transparent for standard icons, avoiding upscaled blurry serif text).
   - Targets:
     - `apps/web/app/assets/favicon/favicon-16x16.png`, `favicon-32x32.png`, `favicon.ico`, `apple-touch-icon.png`
     - `apps/web/app/assets/icons/icon-180x180.png`, `icon-512x512.png`
     - `apps/web/public/favicon/android-chrome-192x192.png`, `android-chrome-512x512.png`
     - `apps/web/public/icons/icon-192x192.png`, `icon-348x348.png`, `icon-512x512.png`
     - `apps/web/public/plane-logos/plane-mobile-pwa.png`
   - Update `apps/web/public/manifest.json`, `apps/web/public/site.webmanifest.json`, `apps/web/app/root.tsx`, and `apps/web/app/layout.tsx` meta `application-name` / `name` / `short_name` / `og:image:alt` from `"Plane"` to `"BWP Notebook"`.

### 5.2 Brand Logo & Loading Spinner Replacement (`apps/web`)

1. **New component:** `apps/web/core/components/common/brand-logo.tsx`
   - Exports `BrandLogo` accepting `{ variant?: "full" | "mark"; className?: string; alt?: string }`.
   - `variant="full"` (default): renders `imperial-dalat-logo.png` (crest + `"Imperial Dalat"`).
   - `variant="mark"`: renders `imperial-dalat-mark.png` (crest-only, for small heights `<= 20px`).
   - Default `alt="Imperial Dalat"`, `className` supports Tailwind sizing with `object-contain`.
2. **Replace all 8 `PlaneLockup` / `PlaneLogo` call sites in `apps/web`:**
   - `apps/web/core/components/auth-screens/header.tsx` (`PlaneLockup` → `<BrandLogo className="h-10 w-auto sm:h-11" />`)
   - `apps/web/core/components/onboarding/header.tsx` (`PlaneLockup` → `<BrandLogo className="h-9 w-auto" />`)
   - `apps/web/core/components/onboarding/tour/root.tsx` (`PlaneLockup` → `<BrandLogo className="h-14 w-auto" />`)
   - `apps/web/core/components/instance/not-ready-view.tsx` (`PlaneLockup` → `<BrandLogo className="h-10 w-auto" />`; replace `GradientLogo` Plane image with `<BrandLogo className="h-24 w-auto" />`)
   - `apps/web/app/(all)/create-workspace/page.tsx` (`PlaneLogo` → `<BrandLogo className="h-10 w-auto" />`)
   - `apps/web/app/(all)/invitations/page.tsx` (`PlaneLogo` → `<BrandLogo className="h-10 w-auto" />`)
   - `apps/web/core/layouts/auth-layout/workspace-wrapper.tsx` (`PlaneLogo` → `<BrandLogo className="h-10 w-auto" />`, update `alt="Plane logo"` on `WorkSpaceNotAvailable`)
   - `apps/web/core/components/global/product-updates/footer.tsx` (`PlaneLogo` → `<BrandLogo variant="mark" className="h-4 w-auto" />`, preserving existing modal links intact).
3. **Update `apps/web/core/components/common/logo-spinner.tsx`:**
   - Replace Plane animated GIFs (`logo-spinner-dark.gif`, `logo-spinner-light.gif`) with `imperial-dalat-logo.png` and a calm CSS `animate-pulse` (`className="h-10 w-auto animate-pulse object-contain sm:h-12"`).

### 5.3 Login Screen Brand Showcase (`apps/web/core/components/auth-screens/footer.tsx`)

- Remove `AccentureLogo`, `DolbyLogo`, `SonyLogo`, `ZerodhaLogo` imports and remove `"Join 10,000+ teams building with Plane"`.
- Render the 3 brand logos from `Logo/` (`bw-premier-collection`, `bwp-premier`, `imperial-dalat`) centered in a responsive horizontal flex row (`flex w-full flex-wrap items-center justify-center gap-x-8 gap-y-4 sm:gap-x-12`).
- Use Tailwind CSS theme visibility (`block dark:hidden` for `-light.png`, `hidden dark:block` for `-dark.png`) leveraging `@custom-variant dark` (`[data-theme*="dark"]`) in `@plane/tailwind-config/variables.css`, eliminating JS hydration flash and automatically supporting `dark` and `dark-contrast`.
- Optically balance logo heights so visual weight matches across aspect ratios (e.g., `h-9 sm:h-10` for `bw-premier-collection` & `bwp-premier`, `h-11 sm:h-12` for `imperial-dalat`).

### 5.4 Full Vietnamese Localization of Login & Auth Flow

Add translation keys to `packages/i18n/src/locales/vi-VN/auth.json` and English fallback keys to `packages/i18n/src/locales/en/auth.json` (plus rebuild `@plane/i18n` so `dist/` reflects new keys):

1. **`apps/web/core/components/auth-screens/header.tsx`:**
   - Fix existing bug where `SIGN_IN` pageTitle was `"Sign up"`. Use `t("auth.common.login")` (`"Đăng nhập"`) + `" - BWP Notebook"`.
2. **`apps/web/core/components/account/auth-forms/auth-header.tsx`:**
   - Replace hardcoded `Titles` with `useTranslation()` keys:
     - `header`: `"Chào mừng trở lại"` (en: `"Welcome back."`)
     - `subHeader`: `"Đăng nhập vào BWP Notebook để quản lý công việc."` (en: `"Sign in to BWP Notebook to manage your work."`)
   - Replace hardcoded invitation subHeaders with `t("auth.sign_in.header.label")` / `t("auth.sign_up.header.label")`.
3. **`apps/web/core/components/account/auth-forms/auth-root.tsx` & `apps/web/core/hooks/oauth/core.tsx`:**
   - Translate `noAuthMethodsAvailable` header/subHeader via i18n (`"Chưa cấu hình phương thức đăng nhập"` / `"Vui lòng liên hệ quản trị viên để bật phương thức đăng nhập cho hệ thống."`).
   - Translate OAuth action labels (`"Đăng nhập với {provider}"`) and pass `dividerText={t("common.or")}` (`"hoặc"`) to `OAuthOptions`.
4. **`packages/ui/src/oauth/oauth-options.tsx` & `packages/ui/src/form-fields/password/`:** _(Our call for clean 100% Vietnamese coverage with zero breaking changes)_
   - Add optional `dividerText?: string` prop (default `"or"`) to `OAuthOptions`.
   - Add optional localization props (or translated strength/criteria labels) to `PasswordStrengthIndicator` so `/accounts/reset-password` and `/accounts/set-password` display Vietnamese password strength feedback (`"Mật khẩu yếu"`, `"Mật khẩu mạnh"`, `"Tối thiểu 8 ký tự"`, etc.) while keeping existing English defaults for any callers that omit the props.
5. **`apps/web/core/components/account/auth-forms/password.tsx`:**
   - Replace hardcoded `"Create account"` with `t("auth.common.create_account")`.
6. **`apps/web/core/components/account/auth-forms/forgot-password.tsx`, `reset-password.tsx`, `set-password.tsx`:**
   - Replace hardcoded English `AuthFormHeader` `title`/`description` props with `t("auth.forgot_password.title")`, `t("auth.forgot_password.description")`, `t("auth.reset_password.title")`, `t("auth.reset_password.description")`, `t("auth.set_password.title")`, `t("auth.set_password.description")`.
7. **`apps/web/helpers/authentication.helper.tsx`:**
   - Localize all user-facing `errorCodeMessages` in Vietnamese (e.g., wrong password, invalid email/username, deactivated account, rate limit, expired code, invalid token, and `USER_DOES_NOT_EXIST` = `"Không tìm thấy tài khoản. Vui lòng kiểm tra lại hoặc liên hệ quản trị viên."` with no sign-up link).
8. **`apps/web/core/components/core/page-title.tsx`:**
   - Update fallback `document.title` to `"BWP Notebook - Sổ tay công việc"`.
9. **`packages/i18n/src/locales/vi-VN/auth.json`:**
   - Replace leftover `"Plane"` mentions in auth keys (e.g. `new_to_plane`) with `"BWP Notebook"`.

### 5.5 Hide Legal Notice & Disable Public Sign Up

1. **Hide `TermsAndConditions` (`apps/web/core/components/account/auth-forms/auth-root.tsx`):**
   - Remove `<TermsAndConditions authType={authMode} />` from `AuthRoot` per user decision ("Ẩn luôn đi"). Keep the file untouched or deprecated cleanly so no unrelated consumers break (note `apps/space` has its own copy).
2. **Hide Sign Up Header Link (`apps/web/core/components/auth-screens/header.tsx`):**
   - Do not render the `additionalAction` sign-up link block on `EAuthModes.SIGN_IN` regardless of backend `config?.enable_signup`.
3. **Redirect `/sign-up` Route (`apps/web/app/(all)/sign-up/page.tsx`):**
   - Render `<Navigate to="/" replace />` from `react-router` so visiting `/sign-up`, `/accounts/sign-up`, or `/register` redirects straight to the Vietnamese login screen.
4. **Prevent Silent Sign-Up Switch (`apps/web/core/components/account/auth-forms/form-root.tsx`):**
   - In `handleEmailVerification`, when `!response.existing`, do **not** call `setAuthMode(EAuthModes.SIGN_UP)` or advance to `EAuthSteps.PASSWORD` / `EAuthSteps.UNIQUE_CODE`; instead call `setErrorInfo(authErrorHandler(EAuthenticationErrorCodes.USER_DOES_NOT_EXIST, data.email))` and keep the user on `EAuthSteps.EMAIL`.

### 5.6 Minimalist Reusable Copyright Footer (`CopyrightFooter`)

#### Component Specification

- **File:** `apps/web/core/components/common/copyright-footer.tsx`
- **Element:** Semantic `<footer className={...}>` (accepts optional `className?: string` for outer spacing tweaks if needed).
- **Dynamic Year:** `const currentYear = new Date().getFullYear();` (automatically reflects the current year).
- **Rendered Text:**
  ```tsx
  <footer
    className={cn(
      "mt-auto flex w-full shrink-0 items-center justify-center border-t border-subtle bg-transparent px-4 py-4 text-center sm:py-5",
      className
    )}
  >
    <p className="font-body text-13 leading-normal font-normal text-tertiary">
      Copyright © {currentYear} — Website by{" "}
      <span className="font-semibold text-secondary transition-colors duration-200 hover:text-primary">IT Leon</span>
    </p>
  </footer>
  ```
- **Design Requirements Audit:**
  - Centered horizontally & vertically: `flex items-center justify-center text-center`.
  - Website's existing font family: `font-body` (`Inter`).
  - Font size 12–13px: `text-13` (13px).
  - Weight 400 regular, 600 for `"IT Leon"`: `font-normal` / `font-semibold`.
  - Subtle muted color + accessible contrast + slightly brighter `"IT Leon"`: `text-tertiary` (muted) and `text-secondary` (slightly brighter) with `hover:text-primary` in `transition-colors duration-200` — all semantic tokens automatically adapt to Light, Dark, Light-Contrast, and Dark-Contrast modes.
  - Thin subtle 1px top border: `border-t border-subtle`.
  - 16–20px vertical padding: `py-4` (16px) on mobile, `sm:py-5` (20px) on tablet/desktop.
  - Transparent background: `bg-transparent`.
  - No gradients, icons, shadows, decorative elements, or excessive animations.
  - Bottom of viewport on short pages without `fixed`: parent uses `min-h-full flex flex-col` inside its scroll container and `CopyrightFooter` uses `mt-auto shrink-0`.

#### Page Integration Map (All Public, Fallback & Non-Workspace Pages — Zero Duplicates)

Every page below renders `<CopyrightFooter />` exactly once at the bottom of its outer flex column (`min-h-full flex flex-col` inside `h-screen overflow-y-auto`):

1. **Login screen (`/`):** `apps/web/core/components/auth-screens/auth-base.tsx` (`AuthHeader` → `AuthRoot` (`flex-grow`) → `AuthFooter` (3 logos, `pb-6`) → `CopyrightFooter`)
2. **Forgot Password (`/accounts/forgot-password`):** `apps/web/app/(all)/accounts/forgot-password/page.tsx`
3. **Reset Password (`/accounts/reset-password`):** `apps/web/app/(all)/accounts/reset-password/page.tsx`
4. **Set Password (`/accounts/set-password`):** `apps/web/app/(all)/accounts/set-password/page.tsx`
5. **Create Workspace (`/create-workspace`):** `apps/web/app/(all)/create-workspace/page.tsx`
6. **Invitations (`/invitations`):** `apps/web/app/(all)/invitations/page.tsx`
7. **Workspace Invitations (`/workspace-invitations`):** `apps/web/app/(all)/workspace-invitations/page.tsx`
8. **Onboarding (`/onboarding`):** `apps/web/app/(all)/onboarding/page.tsx`
9. **Instance Not Ready fallback:** `apps/web/core/components/instance/not-ready-view.tsx`
10. **Instance Maintenance fallback:** `apps/web/core/components/instance/maintenance-view.tsx`
11. **Workspace Not Found & Not Authorized fallbacks:** `apps/web/core/layouts/auth-layout/workspace-wrapper.tsx` (both branches)
12. **404 Not Found page:** `apps/web/app/not-found.tsx`
13. **Production Error fallback:** `apps/web/app/error/prod.tsx`

_Excluded intentionally:_ Logged-in full-viewport app shells (`/[workspaceSlug]/(projects)/*`, `/[workspaceSlug]/(settings)/*`, `/settings/profile/*`).

---

## 6. Calls Made by Us (Please Check While Reading)

1. **Crest-only emblem for tiny favicons & 16px icons:** Cropped the gold crown + laurel `"I"` emblem (`imperial-dalat-mark.png`) for 16×16/32×32 favicons, PWA icons, and the 16px `ProductUpdatesFooter` icon so it stays crisp without tiny blurry bottom text, while showing the full crest + `"Imperial Dalat"` logo everywhere at normal sizes.
2. **No marketing tagline above the 3 login logos:** Removed `"Join 10,000+ teams building with Plane"` cleanly rather than inserting filler text.
3. **CSS `block dark:hidden` / `hidden dark:block` for partner logos:** Prevents light/dark hydration flash and supports `dark-contrast` automatically.
4. **No new test dependencies / lockfile changes:** Kept `pnpm-lock.yaml` untouched (matching CI `--frozen-lockfile`); pure helpers are unit-tested using existing workspace Vitest (`packages/utils`) and `node:test` (`packages/i18n`), paired with real browser responsive & Light/Dark verification.
5. **Backward-compatible localization props in `@plane/ui`:** Added optional `dividerText` to `OAuthOptions` and optional localized labels to `PasswordStrengthIndicator` so zero English leaks on login/reset-password without breaking any other callers.
6. **Complete public & fallback footer coverage:** Added `not-found.tsx`, `maintenance-view.tsx`, `error/prod.tsx`, and the `"Not Authorized!"` branch of `workspace-wrapper.tsx` alongside the auth/account pages, while excluding `/settings/profile` (authenticated full-viewport shell).
7. **Default Vietnamese login heading:** `"Chào mừng trở lại"` / `"Đăng nhập vào BWP Notebook để quản lý công việc."`

---

## 7. Left to the Builder

- Exact optical heights/spacing of the 3 partner logos in `AuthFooter` so visual balance looks natural on desktop, tablet, and mobile.
- Writing and executing the one-off Python Pillow preprocessing script to produce the trimmed Light/Dark brand assets and favicon/PWA PNG/ICO set.
- Structuring pure helper functions & unit tests in existing workspace test suites, rebuilding dependent packages (`@plane/i18n`, `@plane/ui`, `@plane/utils`, `web`), running `pnpm check:lint` & `pnpm --filter=web check:types`, visually verifying desktop/tablet/mobile responsive layouts in Light and Dark modes, and syncing `custom_frontend/build/client` if ready for deploy.
