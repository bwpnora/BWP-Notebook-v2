/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import type { ReactNode } from "react";
import Link from "next/link";
// plane imports
import { SUPPORT_EMAIL } from "@plane/constants";

export enum EPageTypes {
  PUBLIC = "PUBLIC",
  NON_AUTHENTICATED = "NON_AUTHENTICATED",
  SET_PASSWORD = "SET_PASSWORD",
  ONBOARDING = "ONBOARDING",
  AUTHENTICATED = "AUTHENTICATED",
}

export enum EAuthModes {
  SIGN_IN = "SIGN_IN",
  SIGN_UP = "SIGN_UP",
}

export enum EAuthSteps {
  EMAIL = "EMAIL",
  PASSWORD = "PASSWORD",
  UNIQUE_CODE = "UNIQUE_CODE",
}

export enum EErrorAlertType {
  BANNER_ALERT = "BANNER_ALERT",
  INLINE_FIRST_NAME = "INLINE_FIRST_NAME",
  INLINE_EMAIL = "INLINE_EMAIL",
  INLINE_PASSWORD = "INLINE_PASSWORD",
  INLINE_EMAIL_CODE = "INLINE_EMAIL_CODE",
}

export enum EAuthenticationErrorCodes {
  // Global
  INSTANCE_NOT_CONFIGURED = "5000",
  INVALID_EMAIL = "5005",
  EMAIL_REQUIRED = "5010",
  SIGNUP_DISABLED = "5015",
  MAGIC_LINK_LOGIN_DISABLED = "5016",
  BOT_USER_LOGIN_FORBIDDEN = "5017",
  PASSWORD_LOGIN_DISABLED = "5018",
  USER_ACCOUNT_DEACTIVATED = "5019",
  // Password strength
  INVALID_PASSWORD = "5020",
  PASSWORD_TOO_WEAK = "5021",
  SMTP_NOT_CONFIGURED = "5025",
  // Sign Up
  USER_ALREADY_EXIST = "5030",
  AUTHENTICATION_FAILED_SIGN_UP = "5035",
  REQUIRED_EMAIL_PASSWORD_SIGN_UP = "5040",
  INVALID_EMAIL_SIGN_UP = "5045",
  INVALID_EMAIL_MAGIC_SIGN_UP = "5050",
  MAGIC_SIGN_UP_EMAIL_CODE_REQUIRED = "5055",
  // Sign In
  USER_DOES_NOT_EXIST = "5060",
  AUTHENTICATION_FAILED_SIGN_IN = "5065",
  REQUIRED_EMAIL_PASSWORD_SIGN_IN = "5070",
  INVALID_EMAIL_SIGN_IN = "5075",
  INVALID_EMAIL_MAGIC_SIGN_IN = "5080",
  MAGIC_SIGN_IN_EMAIL_CODE_REQUIRED = "5085",
  // Both Sign in and Sign up for magic
  INVALID_MAGIC_CODE_SIGN_IN = "5090",
  INVALID_MAGIC_CODE_SIGN_UP = "5092",
  EXPIRED_MAGIC_CODE_SIGN_IN = "5095",
  EXPIRED_MAGIC_CODE_SIGN_UP = "5097",
  EMAIL_CODE_ATTEMPT_EXHAUSTED_SIGN_IN = "5100",
  EMAIL_CODE_ATTEMPT_EXHAUSTED_SIGN_UP = "5102",
  // Oauth
  OAUTH_NOT_CONFIGURED = "5104",
  GOOGLE_NOT_CONFIGURED = "5105",
  GITHUB_NOT_CONFIGURED = "5110",
  GITLAB_NOT_CONFIGURED = "5111",
  GOOGLE_OAUTH_PROVIDER_ERROR = "5115",
  GITHUB_OAUTH_PROVIDER_ERROR = "5120",
  GITLAB_OAUTH_PROVIDER_ERROR = "5121",
  // Reset Password
  INVALID_PASSWORD_TOKEN = "5125",
  EXPIRED_PASSWORD_TOKEN = "5130",
  // Change password
  INCORRECT_OLD_PASSWORD = "5135",
  MISSING_PASSWORD = "5138",
  INVALID_NEW_PASSWORD = "5140",
  // set password
  PASSWORD_ALREADY_SET = "5145",
  // Admin
  ADMIN_ALREADY_EXIST = "5150",
  REQUIRED_ADMIN_EMAIL_PASSWORD_FIRST_NAME = "5155",
  INVALID_ADMIN_EMAIL = "5160",
  INVALID_ADMIN_PASSWORD = "5165",
  REQUIRED_ADMIN_EMAIL_PASSWORD = "5170",
  ADMIN_AUTHENTICATION_FAILED = "5175",
  ADMIN_USER_ALREADY_EXIST = "5180",
  ADMIN_USER_DOES_NOT_EXIST = "5185",
  ADMIN_USER_DEACTIVATED = "5190",
  // Rate limit
  RATE_LIMIT_EXCEEDED = "5900",
}

export type TAuthErrorInfo = {
  type: EErrorAlertType;
  code: EAuthenticationErrorCodes;
  title: string;
  message: ReactNode;
};

const errorCodeMessages: {
  [key in EAuthenticationErrorCodes]: { title: string; message: (email?: string) => ReactNode };
} = {
  // global
  [EAuthenticationErrorCodes.INSTANCE_NOT_CONFIGURED]: {
    title: "Hệ thống chưa được cấu hình",
    message: () => "Hệ thống chưa được cấu hình. Vui lòng liên hệ quản trị viên.",
  },
  [EAuthenticationErrorCodes.INVALID_EMAIL]: {
    title: "Tên người dùng hoặc email không hợp lệ",
    message: () => "Tên người dùng hoặc email không hợp lệ. Vui lòng thử lại.",
  },
  [EAuthenticationErrorCodes.EMAIL_REQUIRED]: {
    title: "Thiếu tên người dùng hoặc email",
    message: () => "Vui lòng nhập tên người dùng hoặc email và thử lại.",
  },
  [EAuthenticationErrorCodes.SIGNUP_DISABLED]: {
    title: "Tính năng đăng ký đã tắt",
    message: () => "Tính năng đăng ký tài khoản đã bị tắt. Vui lòng liên hệ quản trị viên.",
  },
  [EAuthenticationErrorCodes.MAGIC_LINK_LOGIN_DISABLED]: {
    title: "Đăng nhập bằng mã xác minh đã tắt",
    message: () => "Đăng nhập bằng mã xác minh đã bị tắt. Vui lòng liên hệ quản trị viên.",
  },
  [EAuthenticationErrorCodes.PASSWORD_LOGIN_DISABLED]: {
    title: "Đăng nhập bằng mật khẩu đã tắt",
    message: () => "Đăng nhập bằng mật khẩu đã bị tắt. Vui lòng liên hệ quản trị viên.",
  },
  [EAuthenticationErrorCodes.USER_ACCOUNT_DEACTIVATED]: {
    title: "Tài khoản đã bị vô hiệu hóa",
    message: () =>
      `Tài khoản của bạn đã bị vô hiệu hóa. Vui lòng liên hệ ${SUPPORT_EMAIL ? SUPPORT_EMAIL : "quản trị viên"}.`,
  },
  [EAuthenticationErrorCodes.BOT_USER_LOGIN_FORBIDDEN]: {
    title: "Không được phép đăng nhập",
    message: () => "Tài khoản này không thể dùng để đăng nhập. Vui lòng sử dụng tài khoản cá nhân.",
  },
  [EAuthenticationErrorCodes.INVALID_PASSWORD]: {
    title: "Mật khẩu không đúng",
    message: () => "Mật khẩu không đúng. Vui lòng thử lại.",
  },
  [EAuthenticationErrorCodes.PASSWORD_TOO_WEAK]: {
    title: "Mật khẩu quá yếu",
    message: () => "Vui lòng sử dụng mật khẩu mạnh hơn.",
  },
  [EAuthenticationErrorCodes.SMTP_NOT_CONFIGURED]: {
    title: "Chưa cấu hình SMTP",
    message: () => "Hệ thống chưa cấu hình gửi email (SMTP). Vui lòng liên hệ quản trị viên.",
  },

  // sign up
  [EAuthenticationErrorCodes.USER_ALREADY_EXIST]: {
    title: "Tài khoản đã tồn tại",
    message: (email = undefined) => (
      <div>
        Tài khoản của bạn đã được đăng ký.&nbsp;
        <Link
          className="font-medium underline underline-offset-4 transition-all hover:font-bold"
          href={`/${email ? `?email=${encodeURIComponent(email)}` : ``}`}
        >
          Đăng nhập
        </Link>
        &nbsp;ngay.
      </div>
    ),
  },
  [EAuthenticationErrorCodes.REQUIRED_EMAIL_PASSWORD_SIGN_UP]: {
    title: "Thiếu thông tin đăng nhập",
    message: () => "Vui lòng nhập đầy đủ email và mật khẩu.",
  },
  [EAuthenticationErrorCodes.AUTHENTICATION_FAILED_SIGN_UP]: {
    title: "Xác thực thất bại",
    message: () => "Xác thực thất bại. Vui lòng thử lại.",
  },
  [EAuthenticationErrorCodes.INVALID_EMAIL_SIGN_UP]: {
    title: "Email không hợp lệ",
    message: () => "Email không hợp lệ. Vui lòng thử lại.",
  },
  [EAuthenticationErrorCodes.MAGIC_SIGN_UP_EMAIL_CODE_REQUIRED]: {
    title: "Thiếu email và mã xác minh",
    message: () => "Vui lòng nhập email và mã xác minh rồi thử lại.",
  },
  [EAuthenticationErrorCodes.INVALID_EMAIL_MAGIC_SIGN_UP]: {
    title: "Email không hợp lệ",
    message: () => "Email không hợp lệ. Vui lòng thử lại.",
  },

  [EAuthenticationErrorCodes.USER_DOES_NOT_EXIST]: {
    title: "Không tìm thấy tài khoản",
    message: () => "Không tìm thấy tài khoản. Vui lòng kiểm tra lại thông tin hoặc liên hệ quản trị viên.",
  },
  [EAuthenticationErrorCodes.REQUIRED_EMAIL_PASSWORD_SIGN_IN]: {
    title: "Thiếu thông tin đăng nhập",
    message: () => "Vui lòng nhập đầy đủ tên người dùng/email và mật khẩu.",
  },
  [EAuthenticationErrorCodes.AUTHENTICATION_FAILED_SIGN_IN]: {
    title: "Đăng nhập thất bại",
    message: () => "Tên đăng nhập hoặc mật khẩu không chính xác. Vui lòng thử lại.",
  },
  [EAuthenticationErrorCodes.INVALID_EMAIL_SIGN_IN]: {
    title: "Tên người dùng hoặc email không hợp lệ",
    message: () => "Tên người dùng hoặc email không hợp lệ. Vui lòng thử lại.",
  },
  [EAuthenticationErrorCodes.MAGIC_SIGN_IN_EMAIL_CODE_REQUIRED]: {
    title: "Thiếu email và mã xác minh",
    message: () => "Vui lòng nhập email và mã xác minh rồi thử lại.",
  },
  [EAuthenticationErrorCodes.INVALID_EMAIL_MAGIC_SIGN_IN]: {
    title: "Email không hợp lệ",
    message: () => "Email không hợp lệ. Vui lòng thử lại.",
  },

  // Both Sign in and Sign up
  [EAuthenticationErrorCodes.INVALID_MAGIC_CODE_SIGN_IN]: {
    title: "Mã xác minh không đúng",
    message: () => "Mã xác minh không hợp lệ. Vui lòng thử lại.",
  },
  [EAuthenticationErrorCodes.INVALID_MAGIC_CODE_SIGN_UP]: {
    title: "Mã xác minh không đúng",
    message: () => "Mã xác minh không hợp lệ. Vui lòng thử lại.",
  },
  [EAuthenticationErrorCodes.EXPIRED_MAGIC_CODE_SIGN_IN]: {
    title: "Mã xác minh đã hết hạn",
    message: () => "Mã xác minh đã hết hạn. Vui lòng yêu cầu mã mới và thử lại.",
  },
  [EAuthenticationErrorCodes.EXPIRED_MAGIC_CODE_SIGN_UP]: {
    title: "Mã xác minh đã hết hạn",
    message: () => "Mã xác minh đã hết hạn. Vui lòng yêu cầu mã mới và thử lại.",
  },
  [EAuthenticationErrorCodes.EMAIL_CODE_ATTEMPT_EXHAUSTED_SIGN_IN]: {
    title: "Mã xác minh đã hết hạn",
    message: () => "Bạn đã nhập sai mã quá số lần cho phép. Vui lòng yêu cầu mã mới.",
  },
  [EAuthenticationErrorCodes.EMAIL_CODE_ATTEMPT_EXHAUSTED_SIGN_UP]: {
    title: "Mã xác minh đã hết hạn",
    message: () => "Bạn đã nhập sai mã quá số lần cho phép. Vui lòng yêu cầu mã mới.",
  },

  // Oauth
  [EAuthenticationErrorCodes.OAUTH_NOT_CONFIGURED]: {
    title: "Chưa cấu hình OAuth",
    message: () => "Đăng nhập OAuth chưa được cấu hình. Vui lòng liên hệ quản trị viên.",
  },
  [EAuthenticationErrorCodes.GOOGLE_NOT_CONFIGURED]: {
    title: "Chưa cấu hình Google",
    message: () => "Đăng nhập Google chưa được cấu hình. Vui lòng liên hệ quản trị viên.",
  },
  [EAuthenticationErrorCodes.GITHUB_NOT_CONFIGURED]: {
    title: "Chưa cấu hình GitHub",
    message: () => "Đăng nhập GitHub chưa được cấu hình. Vui lòng liên hệ quản trị viên.",
  },
  [EAuthenticationErrorCodes.GITLAB_NOT_CONFIGURED]: {
    title: "Chưa cấu hình GitLab",
    message: () => "Đăng nhập GitLab chưa được cấu hình. Vui lòng liên hệ quản trị viên.",
  },
  [EAuthenticationErrorCodes.GOOGLE_OAUTH_PROVIDER_ERROR]: {
    title: "Lỗi đăng nhập Google",
    message: () => "Đã xảy ra lỗi khi đăng nhập bằng Google. Vui lòng thử lại.",
  },
  [EAuthenticationErrorCodes.GITHUB_OAUTH_PROVIDER_ERROR]: {
    title: "Lỗi đăng nhập GitHub",
    message: () => "Đã xảy ra lỗi khi đăng nhập bằng GitHub. Vui lòng thử lại.",
  },
  [EAuthenticationErrorCodes.GITLAB_OAUTH_PROVIDER_ERROR]: {
    title: "Lỗi đăng nhập GitLab",
    message: () => "Đã xảy ra lỗi khi đăng nhập bằng GitLab. Vui lòng thử lại.",
  },

  // Reset Password
  [EAuthenticationErrorCodes.INVALID_PASSWORD_TOKEN]: {
    title: "Liên kết đặt lại mật khẩu không hợp lệ",
    message: () => "Liên kết đặt lại mật khẩu không hợp lệ.",
  },
  [EAuthenticationErrorCodes.EXPIRED_PASSWORD_TOKEN]: {
    title: "Liên kết đặt lại mật khẩu đã hết hạn",
    message: () => "Liên kết đặt lại mật khẩu đã hết hạn. Vui lòng yêu cầu liên kết mới.",
  },

  // Change password
  [EAuthenticationErrorCodes.MISSING_PASSWORD]: {
    title: "Thiếu mật khẩu",
    message: () => "Vui lòng nhập mật khẩu và thử lại.",
  },
  [EAuthenticationErrorCodes.INCORRECT_OLD_PASSWORD]: {
    title: "Mật khẩu cũ không đúng",
    message: () => "Mật khẩu cũ không chính xác. Vui lòng thử lại.",
  },
  [EAuthenticationErrorCodes.INVALID_NEW_PASSWORD]: {
    title: "Mật khẩu mới không hợp lệ",
    message: () => "Mật khẩu mới không hợp lệ. Vui lòng thử lại.",
  },

  // set password
  [EAuthenticationErrorCodes.PASSWORD_ALREADY_SET]: {
    title: "Mật khẩu đã được thiết lập",
    message: () => "Tài khoản này đã được đặt mật khẩu trước đó.",
  },

  // admin
  [EAuthenticationErrorCodes.ADMIN_ALREADY_EXIST]: {
    title: "Quản trị viên đã tồn tại",
    message: () => "Tài khoản quản trị viên đã tồn tại. Vui lòng thử lại.",
  },
  [EAuthenticationErrorCodes.REQUIRED_ADMIN_EMAIL_PASSWORD_FIRST_NAME]: {
    title: "Thiếu thông tin quản trị viên",
    message: () => "Vui lòng nhập đầy đủ email, mật khẩu và tên.",
  },
  [EAuthenticationErrorCodes.INVALID_ADMIN_EMAIL]: {
    title: "Email quản trị viên không hợp lệ",
    message: () => "Email quản trị viên không hợp lệ. Vui lòng thử lại.",
  },
  [EAuthenticationErrorCodes.INVALID_ADMIN_PASSWORD]: {
    title: "Mật khẩu quản trị viên không hợp lệ",
    message: () => "Mật khẩu quản trị viên không hợp lệ. Vui lòng thử lại.",
  },
  [EAuthenticationErrorCodes.REQUIRED_ADMIN_EMAIL_PASSWORD]: {
    title: "Thiếu email và mật khẩu",
    message: () => "Vui lòng nhập đầy đủ email và mật khẩu.",
  },
  [EAuthenticationErrorCodes.ADMIN_AUTHENTICATION_FAILED]: {
    title: "Xác thực thất bại",
    message: () => "Xác thực thất bại. Vui lòng thử lại.",
  },
  [EAuthenticationErrorCodes.ADMIN_USER_ALREADY_EXIST]: {
    title: "Tài khoản quản trị viên đã tồn tại",
    message: () => (
      <div>
        Tài khoản quản trị viên đã tồn tại.&nbsp;
        <Link className="font-medium underline underline-offset-4 transition-all hover:font-bold" href="/admin">
          Đăng nhập
        </Link>
        &nbsp;ngay.
      </div>
    ),
  },
  [EAuthenticationErrorCodes.ADMIN_USER_DOES_NOT_EXIST]: {
    title: "Tài khoản quản trị viên không tồn tại",
    message: () => (
      <div>
        Tài khoản quản trị viên không tồn tại.&nbsp;
        <Link className="font-medium underline underline-offset-4 transition-all hover:font-bold" href="/admin">
          Đăng nhập
        </Link>
        &nbsp;ngay.
      </div>
    ),
  },
  [EAuthenticationErrorCodes.ADMIN_USER_DEACTIVATED]: {
    title: "Tài khoản quản trị viên đã bị vô hiệu hóa",
    message: () => <div>Tài khoản của bạn đã bị vô hiệu hóa.</div>,
  },
  [EAuthenticationErrorCodes.RATE_LIMIT_EXCEEDED]: {
    title: "Vượt quá giới hạn yêu cầu",
    message: () => "Bạn đã thao tác quá nhiều lần. Vui lòng thử lại sau ít phút.",
  },
};

export const authErrorHandler = (errorCode: EAuthenticationErrorCodes, email?: string): TAuthErrorInfo | undefined => {
  const bannerAlertErrorCodes = [
    EAuthenticationErrorCodes.INSTANCE_NOT_CONFIGURED,
    EAuthenticationErrorCodes.INVALID_EMAIL,
    EAuthenticationErrorCodes.EMAIL_REQUIRED,
    EAuthenticationErrorCodes.SIGNUP_DISABLED,
    EAuthenticationErrorCodes.MAGIC_LINK_LOGIN_DISABLED,
    EAuthenticationErrorCodes.PASSWORD_LOGIN_DISABLED,
    EAuthenticationErrorCodes.BOT_USER_LOGIN_FORBIDDEN,
    EAuthenticationErrorCodes.USER_ACCOUNT_DEACTIVATED,
    EAuthenticationErrorCodes.INVALID_PASSWORD,
    EAuthenticationErrorCodes.SMTP_NOT_CONFIGURED,
    EAuthenticationErrorCodes.USER_ALREADY_EXIST,
    EAuthenticationErrorCodes.AUTHENTICATION_FAILED_SIGN_UP,
    EAuthenticationErrorCodes.REQUIRED_EMAIL_PASSWORD_SIGN_UP,
    EAuthenticationErrorCodes.INVALID_EMAIL_SIGN_UP,
    EAuthenticationErrorCodes.INVALID_EMAIL_MAGIC_SIGN_UP,
    EAuthenticationErrorCodes.MAGIC_SIGN_UP_EMAIL_CODE_REQUIRED,
    EAuthenticationErrorCodes.USER_DOES_NOT_EXIST,
    EAuthenticationErrorCodes.AUTHENTICATION_FAILED_SIGN_IN,
    EAuthenticationErrorCodes.REQUIRED_EMAIL_PASSWORD_SIGN_IN,
    EAuthenticationErrorCodes.INVALID_EMAIL_SIGN_IN,
    EAuthenticationErrorCodes.INVALID_EMAIL_MAGIC_SIGN_IN,
    EAuthenticationErrorCodes.MAGIC_SIGN_IN_EMAIL_CODE_REQUIRED,
    EAuthenticationErrorCodes.INVALID_MAGIC_CODE_SIGN_IN,
    EAuthenticationErrorCodes.INVALID_MAGIC_CODE_SIGN_UP,
    EAuthenticationErrorCodes.EXPIRED_MAGIC_CODE_SIGN_IN,
    EAuthenticationErrorCodes.EXPIRED_MAGIC_CODE_SIGN_UP,
    EAuthenticationErrorCodes.EMAIL_CODE_ATTEMPT_EXHAUSTED_SIGN_IN,
    EAuthenticationErrorCodes.EMAIL_CODE_ATTEMPT_EXHAUSTED_SIGN_UP,
    EAuthenticationErrorCodes.OAUTH_NOT_CONFIGURED,
    EAuthenticationErrorCodes.GOOGLE_NOT_CONFIGURED,
    EAuthenticationErrorCodes.GITHUB_NOT_CONFIGURED,
    EAuthenticationErrorCodes.GITLAB_NOT_CONFIGURED,
    EAuthenticationErrorCodes.GOOGLE_OAUTH_PROVIDER_ERROR,
    EAuthenticationErrorCodes.GITHUB_OAUTH_PROVIDER_ERROR,
    EAuthenticationErrorCodes.GITLAB_OAUTH_PROVIDER_ERROR,
    EAuthenticationErrorCodes.INVALID_PASSWORD_TOKEN,
    EAuthenticationErrorCodes.EXPIRED_PASSWORD_TOKEN,
    EAuthenticationErrorCodes.INCORRECT_OLD_PASSWORD,
    EAuthenticationErrorCodes.MISSING_PASSWORD,
    EAuthenticationErrorCodes.INVALID_NEW_PASSWORD,
    EAuthenticationErrorCodes.PASSWORD_ALREADY_SET,
    EAuthenticationErrorCodes.ADMIN_ALREADY_EXIST,
    EAuthenticationErrorCodes.REQUIRED_ADMIN_EMAIL_PASSWORD_FIRST_NAME,
    EAuthenticationErrorCodes.INVALID_ADMIN_EMAIL,
    EAuthenticationErrorCodes.INVALID_ADMIN_PASSWORD,
    EAuthenticationErrorCodes.REQUIRED_ADMIN_EMAIL_PASSWORD,
    EAuthenticationErrorCodes.ADMIN_AUTHENTICATION_FAILED,
    EAuthenticationErrorCodes.ADMIN_USER_ALREADY_EXIST,
    EAuthenticationErrorCodes.ADMIN_USER_DOES_NOT_EXIST,
    EAuthenticationErrorCodes.ADMIN_USER_DEACTIVATED,
    EAuthenticationErrorCodes.RATE_LIMIT_EXCEEDED,
    EAuthenticationErrorCodes.PASSWORD_TOO_WEAK,
  ];

  if (bannerAlertErrorCodes.includes(errorCode))
    return {
      type: EErrorAlertType.BANNER_ALERT,
      code: errorCode,
      title: errorCodeMessages[errorCode]?.title || "Lỗi",
      message: errorCodeMessages[errorCode]?.message(email) || "Đã xảy ra lỗi. Vui lòng thử lại.",
    };

  return undefined;
};

export const passwordErrors = [
  EAuthenticationErrorCodes.PASSWORD_TOO_WEAK,
  EAuthenticationErrorCodes.INVALID_NEW_PASSWORD,
];
