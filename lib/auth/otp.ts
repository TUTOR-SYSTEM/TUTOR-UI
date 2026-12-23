/** Số chữ số của mã đặt lại mật khẩu. Khớp `^\d{6}$` ở BE (`user` / `gateway`). */
export const OTP_LENGTH = 6;

/** Thời gian chờ trước khi được gửi lại mã (giây). */
export const OTP_RESEND_COOLDOWN_SECONDS = 60;

/** Chỉ giữ chữ số và cắt còn tối đa `OTP_LENGTH` ký tự (dùng cho ô nhập và khi dán mã). */
export function normalizeOtp(value: string): string {
  return value.replace(/\D/g, "").slice(0, OTP_LENGTH);
}

/** `true` khi đủ đúng `OTP_LENGTH` chữ số. */
export function isCompleteOtp(value: string): boolean {
  return new RegExp(`^\\d{${OTP_LENGTH}}$`).test(value);
}

/**
 * `true` khi BE từ chối mã ở `verify-otp` / `reset-password`: 400 là mã sai hoặc hết hạn (hai endpoint
 * này không trả 400 cho lý do người dùng gặp nào khác), hoặc 422 trên field `otp`.
 */
export function isOtpError(error: unknown): boolean {
  if ((error as { statusCode?: number })?.statusCode === 400) return true;
  const data = (error as { data?: { errors?: unknown; issues?: unknown } })
    ?.data;
  const hit = (list: unknown, key: "field" | "path") =>
    Array.isArray(list) &&
    list.some((item) => {
      const v = (item as Record<string, unknown>)?.[key];
      return Array.isArray(v) ? v.includes("otp") : v === "otp";
    });
  return hit(data?.errors, "field") || hit(data?.issues, "path");
}
