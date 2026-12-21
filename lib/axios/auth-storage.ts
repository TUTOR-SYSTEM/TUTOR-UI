/** Tên key persist của `useAuthStore` (zustand). Store không còn lưu token vào đây (S4). */
export const AUTH_STORE_KEY = "auth-store";

const LEGACY_ACCESS_KEY = "accessToken";
const LEGACY_REFRESH_KEY = "refreshToken";

/**
 * Xóa token còn sót trong localStorage: key của thiết kế cũ (access/refresh rời) và bản persist
 * cũ của `useAuthStore` (có chứa access token). Access token chỉ sống trong bộ nhớ; khi mở lại
 * trang, `AuthProvider` đổi refresh cookie httpOnly lấy access token mới.
 */
export function clearLegacyAuthTokens(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(LEGACY_ACCESS_KEY);
    window.localStorage.removeItem(LEGACY_REFRESH_KEY);
    window.localStorage.removeItem(AUTH_STORE_KEY);
  } catch {
    // localStorage not available
  }
}
