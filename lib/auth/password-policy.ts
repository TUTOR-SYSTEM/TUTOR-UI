import { z } from "zod";

/** Độ dài mật khẩu dùng chung: tạo tài khoản, đổi mật khẩu, đặt lại mật khẩu. */
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 100;
/** bcrypt chỉ đọc 72 byte đầu nên BE từ chối mật khẩu mới dài hơn (chữ có dấu chiếm 2–3 byte). */
export const NEW_PASSWORD_MAX_BYTES = 72;

/**
 * Đăng nhập: không ép tối thiểu — tài khoản cũ có thể đặt mật khẩu ngắn hơn 8 ký tự và vẫn phải
 * đăng nhập được. Chỉ chặn rỗng và quá dài.
 */
export const loginPasswordSchema = z.string().min(1).max(PASSWORD_MAX_LENGTH);

/**
 * Độ phức tạp BE yêu cầu (`user` / `gateway` `passwordFieldSchema`): có chữ thường, chữ hoa,
 * chữ số và ký tự đặc biệt.
 */
export function hasPasswordComplexity(value: string): boolean {
  return (
    /[a-z]/.test(value) &&
    /[A-Z]/.test(value) &&
    /\d/.test(value) &&
    /[^A-Za-z0-9]/.test(value)
  );
}

/** Trả thông báo lỗi cho mật khẩu mới, hoặc `null` nếu hợp lệ. */
export function newPasswordError(
  value: string,
  messages: { tooShort: string; tooLong: string; complexity: string },
): string | null {
  if (value.length < PASSWORD_MIN_LENGTH) return messages.tooShort;
  if (new TextEncoder().encode(value).length > NEW_PASSWORD_MAX_BYTES) {
    return messages.tooLong;
  }
  return hasPasswordComplexity(value) ? null : messages.complexity;
}

/** Trả thông báo lỗi cho mật khẩu đăng nhập, hoặc `null` nếu hợp lệ. */
export function loginPasswordError(
  value: string,
  messages: { required: string; tooLong: string },
): string | null {
  const result = loginPasswordSchema.safeParse(value);
  if (result.success) return null;
  return result.error.issues[0]?.code === "too_big"
    ? messages.tooLong
    : messages.required;
}
