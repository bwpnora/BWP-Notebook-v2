/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

/**
 * Input Validation Utilities
 * Following OWASP Input Validation best practices using allowlist approach
 *
 * Security: Blocks injection-risk characters: < > ' " % # { } [ ] * ^ !
 * These patterns are designed to prevent XSS, SQL injection, template injection,
 * and other security vulnerabilities while maintaining good UX
 */

// =============================================================================
// VALIDATION REGEX PATTERNS
// =============================================================================

/**
 * Person Name Pattern (for first_name, last_name)
 * Allows: Unicode letters (\p{L}), combining diacritical marks (\p{M}), spaces, hyphens, apostrophes
 * Use case: Accommodates international names in both NFC and NFD forms (e.g., "Trần Thị Loan Anh", "José", "李明")
 * Blocks: Injection-risk characters and special symbols
 */
export const PERSON_NAME_REGEX = /^[\p{L}\p{M}\s'-]+$/u;

/**
 * Display Name Pattern (for display_name)
 * Allows: Unicode letters (\p{L}), combining marks (\p{M}), numbers (\p{N}), spaces, underscore, period, hyphen
 * Use case: Supports natural Vietnamese/international display names ("Trần Thị Loan Anh") and handles ("loan.anh_01")
 * Blocks: Injection-risk characters
 */
export const DISPLAY_NAME_REGEX = /^[\p{L}\p{M}\p{N}\s_.-]+$/u;

/**
 * Company/Organization Name Pattern (for company_name, workspace names)
 * Allows: Unicode letters (\p{L}), numbers (\p{N}), spaces, underscores, hyphens
 * Use case: International business names like "Société Générale", "株式会社", "Müller GmbH"
 * Blocks: Special punctuation and injection-risk chars
 */
export const COMPANY_NAME_REGEX = /^[\p{L}\p{N}\s_-]+$/u;

/**
 * Requires at least one Unicode letter or digit in a string.
 * Used to reject symbol-only inputs like "-_________-" in workspace/company names.
 */
export const HAS_ALPHANUMERIC_REGEX = /[\p{L}\p{N}]/u;

/**
 * URL Slug Pattern (for workspace slugs, URL-safe identifiers)
 * Allows: Unicode letters (\p{L}), numbers (\p{N}), underscores, hyphens
 * Use case: International URL-safe identifiers like "josé-workspace", "李明-project"
 * Blocks: Spaces and special characters (URL encoding will handle Unicode in actual URLs)
 */
export const SLUG_REGEX = /^[\p{L}\p{N}_-]+$/u;

// =============================================================================
// VALIDATION FUNCTIONS
// =============================================================================

export type TPersonNameValidationMessages = {
  required?: string;
  maxLength?: string;
  injectionChars?: string;
  invalidChars?: string;
};

export type TDisplayNameValidationMessages = {
  required?: string;
  maxLength?: string;
  injectionChars?: string;
  invalidChars?: string;
  alphanumericRequired?: string;
};

export type TPersonNameValidationOptions = {
  required?: boolean;
  messages?: TPersonNameValidationMessages;
};

export type TDisplayNameValidationOptions = {
  required?: boolean;
  messages?: TDisplayNameValidationMessages;
};

/**
 * @description Creates a React Hook Form-safe person name validator with optional required flag and localized messages
 */
export const createPersonNameValidator =
  (options?: TPersonNameValidationOptions) =>
  (name: string | null | undefined): boolean | string => {
    const required = options?.required ?? true;
    const messages = options?.messages;
    const value = name ?? "";

    if (value.trim() === "") {
      return required ? (messages?.required ?? "Name is required") : true;
    }

    if (value.length > 50) {
      return messages?.maxLength ?? "Name must be 50 characters or less";
    }

    if (hasInjectionRiskChars(value)) {
      return messages?.injectionChars ?? "Names cannot contain special characters like < > ' \" { } [ ] * ^ ! # %";
    }

    if (!PERSON_NAME_REGEX.test(value)) {
      return messages?.invalidChars ?? "Names can only contain letters, spaces, hyphens, and apostrophes";
    }

    return true;
  };

/**
 * @description Validates person names (first name, last name) — 1-arg signature stays 100% compatible with React Hook Form `validate: validatePersonName`
 */
export const validatePersonName = (name: string): boolean | string => createPersonNameValidator()(name);

/**
 * @description Creates a React Hook Form-safe display name validator allowing Unicode letters/marks, digits, spaces, periods, hyphens, and underscores
 */
export const createDisplayNameValidator =
  (options?: TDisplayNameValidationOptions) =>
  (displayName: string | null | undefined): boolean | string => {
    const required = options?.required ?? false;
    const messages = options?.messages;
    const value = displayName ?? "";

    if (value.trim() === "") {
      return required ? (messages?.required ?? "Display name is required") : true;
    }

    if (value.length > 50) {
      return messages?.maxLength ?? "Display name must be 50 characters or less";
    }

    if (hasInjectionRiskChars(value)) {
      return (
        messages?.injectionChars ?? "Display name cannot contain special characters like < > ' \" { } [ ] * ^ ! # %"
      );
    }

    if (!DISPLAY_NAME_REGEX.test(value)) {
      return (
        messages?.invalidChars ??
        "Display name can only contain letters, numbers, spaces, periods, hyphens, and underscores"
      );
    }

    if (!HAS_ALPHANUMERIC_REGEX.test(value)) {
      return messages?.alphanumericRequired ?? "Display name must contain at least one letter or number";
    }

    return true;
  };

/**
 * @description Validates display names — 1-arg signature stays 100% compatible with React Hook Form `validate: validateDisplayName`
 */
export const validateDisplayName = (displayName: string): boolean | string => createDisplayNameValidator()(displayName);

/**
 * @description Validates company and organization names
 * @param {string} companyName - Company name to validate
 * @param {boolean} required - Whether the field is required
 * @returns {boolean | string} true if valid, error message if invalid
 * @example
 * validateCompanyName("Acme Corp") // returns true
 * validateCompanyName("Acme_Corp-123") // returns true
 * validateCompanyName("Acme{Corp}") // returns error message
 */
export const validateCompanyName = (companyName: string, required: boolean = false): boolean | string => {
  if (!companyName || companyName.trim() === "") {
    return required ? "Company name is required" : true;
  }

  if (companyName.length > 80) {
    return "Company name must be 80 characters or less";
  }

  if (hasInjectionRiskChars(companyName)) {
    return "Company name cannot contain special characters like < > ' \" { } [ ] * ^ ! # %";
  }

  if (!COMPANY_NAME_REGEX.test(companyName)) {
    return "Company name can only contain letters, numbers, spaces, hyphens, and underscores";
  }

  if (!HAS_ALPHANUMERIC_REGEX.test(companyName)) {
    return "Company name must contain at least one letter or number";
  }

  return true;
};

/**
 * @description Validates company and organization names
 * @param {string} workspaceName - Workspace name to validate
 * @param {boolean} required - Whether the field is required
 * @returns {boolean | string} true if valid, error message if invalid
 * @example
 * validateWorkspaceName("Acme Corp") // returns true
 * validateWorkspaceName("Acme_Corp-123") // returns true
 * validateWorkspaceName("Acme{Corp}") // returns error message
 */
export const validateWorkspaceName = (workspaceName: string, required: boolean = false): boolean | string => {
  if (!workspaceName || workspaceName.trim() === "") {
    return required ? "Workspace name is required" : true;
  }

  if (workspaceName.length > 80) {
    return "Workspace name must be 80 characters or less";
  }

  if (hasInjectionRiskChars(workspaceName)) {
    return "Workspace name cannot contain special characters like < > ' \" { } [ ] * ^ ! # %";
  }

  if (!COMPANY_NAME_REGEX.test(workspaceName)) {
    return "Workspace name can only contain letters, numbers, spaces, hyphens, and underscores";
  }

  if (!HAS_ALPHANUMERIC_REGEX.test(workspaceName)) {
    return "Workspace name must contain at least one letter or number";
  }

  return true;
};

/**
 * @description Validates URL slugs and identifiers
 * @param {string} slug - Slug to validate
 * @returns {boolean | string} true if valid, error message if invalid
 * @example
 * validateSlug("my-workspace") // returns true
 * validateSlug("my_workspace_123") // returns true
 * validateSlug("my workspace") // returns error message (spaces not allowed)
 */
export const validateSlug = (slug: string): boolean | string => {
  if (!slug || slug.trim() === "") {
    return "Slug is required";
  }

  if (slug.length > 48) {
    return "Slug must be 48 characters or less";
  }

  if (hasInjectionRiskChars(slug)) {
    return "Slug cannot contain special characters like < > ' \" { } [ ] * ^ ! # %";
  }

  if (!SLUG_REGEX.test(slug)) {
    return "Slug can only contain letters, numbers, hyphens, and underscores";
  }

  return true;
};

/**
 * @description Checks if a string contains any injection-risk characters
 * @param {string} input - String to check
 * @returns {boolean} true if injection-risk characters found
 * @example
 * hasInjectionRiskChars("Hello World") // returns false
 * hasInjectionRiskChars("Hello<script>") // returns true
 */
export const hasInjectionRiskChars = (input: string): boolean => {
  const injectionRiskPattern = /[<>'"{}[\]*^!#%]/;
  return injectionRiskPattern.test(input);
};
