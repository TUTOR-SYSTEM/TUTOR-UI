const KEY = "reset-password-session";
/** localStorage: chỉ `key` + giờ gửi mã gần nhất, để tab khác cũng đếm ngược (không có email / otp). */
const LAST_SENT_KEY = "reset-password-last-sent";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Yêu cầu đặt lại mật khẩu, giữ trong sessionStorage. Chỉ `key` (mã ngẫu nhiên do BE cấp) được đưa
 * lên URL; `email` để hiển thị và tạo yêu cầu mới khi `key` hết hạn, `otp` có sau bước /verify-otp,
 * `sentAt` (ms) là lúc gửi mã gần nhất, dùng để đếm ngược nút gửi lại.
 */
export type ResetSession = { key: string; email?: string; otp?: string; sentAt?: number };

export function isResetKey(value: string): boolean {
  return UUID_PATTERN.test(value);
}

export function verifyOtpUrl(key: string): string {
  return `/verify-otp?key=${encodeURIComponent(key)}`;
}

export function saveResetSession(session: ResetSession): void {
  if (typeof window === "undefined") return;
  const { key, sentAt } = session;
  const isNewSend = Boolean(sentAt) && sentAt! > readLastSentAt(key);
  window.sessionStorage.setItem(KEY, JSON.stringify(session));
  if (!isNewSend) return;
  try {
    window.localStorage.setItem(LAST_SENT_KEY, JSON.stringify({ key, sentAt }));
  } catch {
    // localStorage không khả dụng: tab này vẫn đếm ngược theo sessionStorage.
  }
}

/** Lúc gửi mã gần nhất (ms) của `key`, kể cả khi gửi từ tab khác; `0` khi không biết. */
export function readLastSentAt(key: string): number {
  if (typeof window === "undefined") return 0;
  const session = readResetSession();
  const own = session?.key === key ? (session.sentAt ?? 0) : 0;
  try {
    const shared = JSON.parse(
      window.localStorage.getItem(LAST_SENT_KEY) ?? "null",
    ) as { key?: unknown; sentAt?: unknown } | null;
    if (shared?.key === key && typeof shared.sentAt === "number") {
      return Math.max(own, shared.sentAt);
    }
  } catch {
    /* ignore corrupt value */
  }
  return own;
}

export function readResetSession(): ResetSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return null;
    const { key, email, otp, sentAt } = JSON.parse(raw) as Partial<ResetSession>;
    if (typeof key !== "string") return null;
    return {
      key,
      email: typeof email === "string" ? email : undefined,
      otp: typeof otp === "string" ? otp : undefined,
      sentAt: typeof sentAt === "number" ? sentAt : undefined,
    };
  } catch {
    /* ignore corrupt value */
  }
  return null;
}

export function clearResetSession(): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(KEY);
  try {
    window.localStorage.removeItem(LAST_SENT_KEY);
  } catch {
    // localStorage không khả dụng
  }
}
