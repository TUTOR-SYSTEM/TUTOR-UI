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

export type ForgotPasswordPayload = { email: string };
export type ForgotPasswordResponse = { ok: boolean };

/** `POST /auth/reset-password`: the 6-digit code from the reset email, bound to its address. */
export type ResetPasswordPayload = {
  email: string;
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
