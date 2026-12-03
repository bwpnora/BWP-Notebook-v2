/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { describe, expect, it } from "vitest";
import {
  createDisplayNameValidator,
  createPersonNameValidator,
  validateDisplayName,
  validatePersonName,
} from "../validation";

describe("validatePersonName & createPersonNameValidator", () => {
  it("requires a non-empty name by default (backward-compatible 1-arg signature)", () => {
    expect(validatePersonName("")).toBe("Name is required");
    expect(validatePersonName("   ")).toBe("Name is required");
    const requiredValidator = createPersonNameValidator();
    expect(requiredValidator(null)).toBe("Name is required");
    expect(requiredValidator(undefined)).toBe("Name is required");
  });

  it("allows empty, whitespace, null, or undefined when required is false (optional last_name)", () => {
    const optionalValidator = createPersonNameValidator({ required: false });
    expect(optionalValidator("")).toBe(true);
    expect(optionalValidator("   ")).toBe(true);
    expect(optionalValidator(null)).toBe(true);
    expect(optionalValidator(undefined)).toBe(true);
  });

  it("accepts Vietnamese names in both NFC and NFD Unicode forms", () => {
    const optionalValidator = createPersonNameValidator({ required: false });
    expect(validatePersonName("Trần Thị Loan Anh")).toBe(true);
    expect(validatePersonName("Trần Thị Loan Anh".normalize("NFD"))).toBe(true);
    expect(optionalValidator("Nguyễn Đặng Bảo Ngọc")).toBe(true);
    expect(validatePersonName("Jean-Paul")).toBe(true);
  });

  it("rejects injection-risk characters even when optional", () => {
    const optionalValidator = createPersonNameValidator({ required: false });
    expect(optionalValidator("Loan<script>")).toMatch(/special characters/);
    expect(optionalValidator('Anh"test')).toMatch(/special characters/);
    expect(validatePersonName("User{1}")).toMatch(/special characters/);
  });

  it("rejects names longer than 50 characters", () => {
    const optionalValidator = createPersonNameValidator({ required: false });
    expect(validatePersonName("A".repeat(51))).toBe("Name must be 50 characters or less");
    expect(optionalValidator("A".repeat(51))).toBe("Name must be 50 characters or less");
  });

  it("supports custom localized validation messages", () => {
    const viMessages = {
      required: "Vui lòng nhập tên",
      maxLength: "Tên tối đa 50 ký tự",
      injectionChars: "Không được chứa ký tự đặc biệt nguy hiểm",
      invalidChars: "Chỉ được chứa chữ cái, khoảng trắng và dấu gạch nối",
    };
    const requiredVi = createPersonNameValidator({ required: true, messages: viMessages });
    const optionalVi = createPersonNameValidator({ required: false, messages: viMessages });

    expect(requiredVi("")).toBe(viMessages.required);
    expect(requiredVi("A".repeat(51))).toBe(viMessages.maxLength);
    expect(optionalVi("Test<script>")).toBe(viMessages.injectionChars);
    expect(optionalVi("User123")).toBe(viMessages.invalidChars);
  });
});

describe("validateDisplayName & createDisplayNameValidator", () => {
  it("allows Vietnamese names with diacritics and spaces (NFC and NFD)", () => {
    const requiredValidator = createDisplayNameValidator({ required: true });
    expect(validateDisplayName("Trần Thị Loan Anh")).toBe(true);
    expect(validateDisplayName("Trần Thị Loan Anh".normalize("NFD"))).toBe(true);
    expect(requiredValidator("Nguyễn Văn A - IT 01")).toBe(true);
    expect(requiredValidator("loan.anh_2026")).toBe(true);
  });

  it("is optional by default and required when required=true", () => {
    const optionalValidator = createDisplayNameValidator();
    const requiredValidator = createDisplayNameValidator({ required: true });
    expect(validateDisplayName("")).toBe(true);
    expect(validateDisplayName("   ")).toBe(true);
    expect(optionalValidator(null)).toBe(true);
    expect(requiredValidator("")).toBe("Display name is required");
    expect(requiredValidator("   ")).toBe("Display name is required");
  });

  it("rejects symbol-only display names that contain no letter or digit", () => {
    const requiredValidator = createDisplayNameValidator({ required: true });
    expect(requiredValidator("---")).toBe("Display name must contain at least one letter or number");
    expect(validateDisplayName("._-")).toBe("Display name must contain at least one letter or number");
  });

  it("still blocks OWASP injection-risk characters", () => {
    const requiredValidator = createDisplayNameValidator({ required: true });
    for (const bad of ["<script>", "a>b", "a'b", 'a"b', "a{b}", "a[b]", "a*b", "a^b", "a!b", "a#b", "a%b"]) {
      expect(requiredValidator(bad)).not.toBe(true);
    }
  });

  it("rejects display names longer than 50 characters", () => {
    const requiredValidator = createDisplayNameValidator({ required: true });
    expect(requiredValidator("A".repeat(51))).toBe("Display name must be 50 characters or less");
  });

  it("supports custom localized validation messages", () => {
    const viMessages = {
      required: "Vui lòng nhập tên hiển thị",
      maxLength: "Tên hiển thị tối đa 50 ký tự",
      injectionChars: "Tên hiển thị không được chứa ký tự đặc biệt",
      invalidChars: "Tên hiển thị chỉ được chứa chữ, số, khoảng trắng, dấu chấm, gạch ngang và gạch dưới",
      alphanumericRequired: "Tên hiển thị phải có ít nhất một chữ cái hoặc chữ số",
    };
    const requiredVi = createDisplayNameValidator({ required: true, messages: viMessages });
    expect(requiredVi("")).toBe(viMessages.required);
    expect(requiredVi("A".repeat(51))).toBe(viMessages.maxLength);
    expect(requiredVi("Loan<b>")).toBe(viMessages.injectionChars);
    expect(requiredVi("Loan@Anh")).toBe(viMessages.invalidChars);
    expect(requiredVi("---")).toBe(viMessages.alphanumericRequired);
  });
});
