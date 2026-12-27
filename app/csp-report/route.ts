/**
 * Nhận báo cáo vi phạm CSP (`report-uri` trong next.config.ts) và ghi ra log của container.
 * Đặt ngoài `/api` để không đụng đường dẫn của gateway. Endpoint công khai (trình duyệt gửi báo
 * cáo không kèm token) nên giới hạn kích thước body và số dòng log mỗi phút.
 */
const MAX_BODY_BYTES = 8 * 1024;
const MAX_LOGS_PER_MINUTE = 60;
const MAX_FIELD_LENGTH = 300;

let windowStart = 0;
let logged = 0;

/** Đọc body tối đa `MAX_BODY_BYTES`, quá thì trả `null` (không tin `Content-Length`). */
async function readLimited(request: Request): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}

/** Bỏ query/fragment: URL trang có thể mang token (reset mật khẩu, OAuth callback). */
function clean(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  return value.split(/[?#]/)[0].slice(0, MAX_FIELD_LENGTH);
}

export async function POST(request: Request): Promise<Response> {
  const text = await readLimited(request);
  if (text === null) return new Response(null, { status: 413 });

  let report: Record<string, unknown> | undefined;
  try {
    report = (JSON.parse(text) as { "csp-report"?: Record<string, unknown> })?.["csp-report"];
  } catch {
    report = undefined;
  }
  if (!report || typeof report !== "object") return new Response(null, { status: 400 });

  const now = Date.now();
  if (now - windowStart >= 60_000) {
    windowStart = now;
    logged = 0;
  }
  if (logged < MAX_LOGS_PER_MINUTE) {
    logged += 1;
    console.warn(
      `[csp] ${JSON.stringify({
        directive: clean(report["effective-directive"] ?? report["violated-directive"]),
        blocked: clean(report["blocked-uri"]),
        page: clean(report["document-uri"]),
        source: clean(report["source-file"]),
        line: typeof report["line-number"] === "number" ? report["line-number"] : undefined,
      })}`,
    );
  }
  return new Response(null, { status: 204 });
}
