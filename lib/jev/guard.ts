import { authenticateGatewayUser, type JevCaller } from "@/lib/jev/verify-token";
import { checkJevRateLimit } from "@/lib/jev/rate-limit";

/** Độ dài tối đa của `task` gửi lên Jev (chặn đốt quota bằng prompt khổng lồ). */
export const JEV_MAX_TASK_LENGTH = 4000;

/** Chỉ gia sư/admin được gọi Jev — STUDENT/PARENT không dùng tới và không nên đốt quota. */
const ALLOWED_ROLES = new Set(["ADMIN", "TUTOR"]);

export type JevGuardResult =
  | { ok: true; caller: JevCaller; task: string }
  | { ok: false; response: Response };

/**
 * Xác thực + phân quyền + rate limit cho mọi route `/api/jev/*`.
 * Thứ tự: xác thực trước (không lộ trạng thái cấu hình cho người chưa đăng nhập),
 * rồi role, cấu hình, body, cuối cùng là hạn mức theo user.
 */
export async function guardJevRequest(
  request: Request,
): Promise<JevGuardResult> {
  // Công cụ cho trợ lý code, UI không gọi tới: tắt trên production trừ khi bật rõ ràng.
  if (process.env.NODE_ENV === "production" && process.env.JEV_ENABLED !== "1") {
    return { ok: false, response: new Response(null, { status: 404 }) };
  }

  const caller = await authenticateGatewayUser(
    request.headers.get("authorization"),
  );
  if (!caller) {
    return {
      ok: false,
      response: Response.json({ message: "Unauthorized" }, { status: 401 }),
    };
  }

  if (!ALLOWED_ROLES.has(caller.role.toUpperCase())) {
    return {
      ok: false,
      response: Response.json({ message: "Forbidden" }, { status: 403 }),
    };
  }

  if (!process.env.TYPESAFE_API_KEY) {
    return {
      ok: false,
      response: Response.json(
        { message: "TYPESAFE_API_KEY chưa được cấu hình" },
        { status: 500 },
      ),
    };
  }

  const body = (await request.json().catch(() => null)) as {
    task?: unknown;
  } | null;
  if (typeof body?.task !== "string" || !body.task.trim()) {
    return {
      ok: false,
      response: Response.json({ message: "Thiếu `task`" }, { status: 400 }),
    };
  }
  if (body.task.length > JEV_MAX_TASK_LENGTH) {
    return {
      ok: false,
      response: Response.json(
        { message: `\`task\` tối đa ${JEV_MAX_TASK_LENGTH} ký tự` },
        { status: 413 },
      ),
    };
  }

  const rate = checkJevRateLimit(caller.id);
  if (!rate.allowed) {
    return {
      ok: false,
      response: Response.json(
        { message: "Quá nhiều yêu cầu Jev, vui lòng thử lại sau" },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
      ),
    };
  }

  return { ok: true, caller, task: body.task };
}
