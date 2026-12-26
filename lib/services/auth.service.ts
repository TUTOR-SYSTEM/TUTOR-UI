import { usePost } from "@/lib/axios/query";
import { resolveLoginUrl } from "@/types/auth.types";
import type {
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  RegisterResponse,
  ForgotPasswordPayload,
  ForgotPasswordResponse,
  ResetPasswordPayload,
  ResetPasswordResponse,
  VerifyEmailPayload,
  VerifyEmailResponse,
  VerifyResetOtpPayload,
  VerifyResetOtpResponse,
  ResendVerifyEmailPayload,
  ResendVerifyEmailResponse,
  SetupParentPasswordPayload,
  SetupParentPasswordResponse,
  LogoutResponse,
} from "@/types/auth.types";

/**
 * BE (`AuthController`) exposes register / login / login-user-code / refresh /
 * forgot-password / reset-password / OAuth. Password reset is a 6-digit code:
 * `forgot-password` emails it, and `reset-password` takes `{ email, otp, password,
 * confirmPassword }`. `register` still emails a verification link whose token is
 * consumed by `verify-email` as `jti`; login is not blocked by it.
 */
export function useAuthActions() {
  const login = usePost<LoginResponse, LoginPayload>(resolveLoginUrl);
  const register = usePost<RegisterResponse, RegisterPayload>("/auth/register");
  const forgotPassword = usePost<ForgotPasswordResponse, ForgotPasswordPayload>(
    "/auth/forgot-password",
  );
  const verifyResetOtp = usePost<VerifyResetOtpResponse, VerifyResetOtpPayload>(
    "/auth/verify-otp",
  );
  const resetPassword = usePost<ResetPasswordResponse, ResetPasswordPayload>(
    "/auth/reset-password",
  );
  const verifyEmail = usePost<VerifyEmailResponse, VerifyEmailPayload>(
    "/auth/verify-email",
  );
  const resendVerifyEmail = usePost<
    ResendVerifyEmailResponse,
    ResendVerifyEmailPayload
  >("/auth/resend-verify-email");
  const setupParentPassword = usePost<
    SetupParentPasswordResponse,
    SetupParentPasswordPayload
  >("/auth/setup-parent-password");

  /** Thu hồi session phía server (gateway xóa refresh cookie). Gọi trước khi xóa state local. */
  const logout = usePost<LogoutResponse, void>("/auth/logout");

  return {
    login,
    register,
    forgotPassword,
    verifyResetOtp,
    resetPassword,
    verifyEmail,
    resendVerifyEmail,
    setupParentPassword,
    logout,
  };
}
