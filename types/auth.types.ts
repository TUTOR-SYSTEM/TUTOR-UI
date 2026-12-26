export type Role = "tutor" | "student" | "parent";
export type ApiRole = "STUDENT" | "PARENT";
export type LoginPayload =
  | { email: string; password: string }
  | { userCode: string; password: string; role: ApiRole };

export const resolveLoginUrl = (payload: LoginPayload) =>
  "userCode" in payload ? "/auth/login/user-code" : "/auth/login";

export type LoginFormValues = {
  email: string;
  identifier: string;
  password: string;
};

/** Body `POST /auth/login*`. Refresh token không nằm trong body — gateway set cookie httpOnly. */
export type LoginResponse = {
  accessToken?: string;
  access_token?: string;
  token?: string;
  user?: unknown;
};

export type RegisterPayload = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};

export type RegisterResponse = {
  user: {
    id: string;
    email: string;
    username: string;
    firstName: string;
    lastName: string;
  };
};

/** `POST /auth/logout` (cần access token). Gateway xóa cookie refresh và session phía server. */
export type LogoutResponse = { message: string };

/** Lần đầu gửi `email`; gửi lại mã thì dùng `key` mà BE đã trả về. */
export type ForgotPasswordPayload = { email: string } | { key: string };
/** `key`: mã ngẫu nhiên của yêu cầu đặt lại, đưa lên URL thay cho email. */
export type ForgotPasswordResponse = { ok: boolean; key: string };

export type ResendVerifyEmailPayload = { email: string };
export type ResendVerifyEmailResponse = { ok: boolean };

/** `POST /auth/verify-otp`: kiểm tra mã, không tiêu mã (mã được dùng ở bước reset-password). */
export type VerifyResetOtpPayload = { key: string; otp: string };
export type VerifyResetOtpResponse = { ok: boolean };

/** `POST /auth/reset-password`: the 6-digit code from the reset email, bound to the request `key`. */
export type ResetPasswordPayload = {
  key: string;
  otp: string;
  password: string;
  confirmPassword: string;
};
export type ResetPasswordResponse = { ok: boolean };

export type VerifyEmailPayload = { jti: string };
export type VerifyEmailResponse = { ok: boolean };

/** Parent's first password, chosen through the one-time link in the setup mail. */
export type SetupParentPasswordPayload = { token: string; password: string };
export type SetupParentPasswordResponse = { ok: boolean };
