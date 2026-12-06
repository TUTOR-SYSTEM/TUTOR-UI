/** Giới hạn số lần gọi Jev theo user trong một cửa sổ thời gian (in-memory, per instance). */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_CALLS_PER_WINDOW = 30;
const MAX_TRACKED_USERS = 1000;

const callsByUser = new Map<string, number[]>();

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; retryAfterSeconds: number };

export function checkJevRateLimit(userId: string): RateLimitResult {
  const now = Date.now();
  const recent = (callsByUser.get(userId) ?? []).filter(
    (at) => now - at < WINDOW_MS,
  );

  if (recent.length >= MAX_CALLS_PER_WINDOW) {
    callsByUser.set(userId, recent);
    const oldest = recent[0] ?? now;
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((WINDOW_MS - (now - oldest)) / 1000)),
    };
  }

  recent.push(now);
  callsByUser.set(userId, recent);

  // Dọn user không còn request trong cửa sổ để map không phình vô hạn.
  if (callsByUser.size > MAX_TRACKED_USERS) {
    for (const [id, timestamps] of callsByUser) {
      if (timestamps.every((at) => now - at >= WINDOW_MS)) callsByUser.delete(id);
    }
  }

  return { allowed: true };
}
