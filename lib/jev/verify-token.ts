import { unwrapApiData } from "@/lib/axios/api-unwrap";

/** Người gọi Jev đã được gateway xác thực (id + role từ profile). */
export type JevCaller = { id: string; role: string };

/**
 * Xác thực Bearer token bằng cách hỏi gateway (`GET /users/detail-user`).
 * Chỉ kiểm tra "có header Bearer" là không đủ: token bất kỳ sẽ được chấp nhận.
 * Gateway trả 2xx chỉ khi token hợp lệ và chưa hết hạn; profile cho biết người gọi là ai/role gì
 * để route giới hạn quyền và rate limit theo user.
 */
export async function authenticateGatewayUser(
  authorization: string | null,
): Promise<JevCaller | null> {
  if (!authorization?.startsWith("Bearer ")) return null;
  const base = (process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:8888").replace(/\/$/, "");
  try {
    const res = await fetch(`${base}/users/detail-user`, {
      headers: { Authorization: authorization },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const raw: unknown = await res.json().catch(() => null);
    const user = unwrapApiData<{ id?: unknown; role?: unknown }>(raw);
    if (typeof user?.id !== "string" || typeof user.role !== "string") return null;
    return { id: user.id, role: user.role };
  } catch {
    return null;
  }
}
