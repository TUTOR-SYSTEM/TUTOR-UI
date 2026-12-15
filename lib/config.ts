/**
 * Địa chỉ gateway API, dùng chung cho axios, refresh token, OAuth, socket và các route server.
 * `NEXT_PUBLIC_*` được đóng vào JS lúc build: đổi URL phía trình duyệt phải build lại.
 */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:8888";
