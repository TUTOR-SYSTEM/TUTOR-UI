import { API_BASE_URL } from "@/lib/config";

/**
 * Proxy tải tệp cùng origin. Gateway `GET /upload/download` trả 302 sang URL presigned của R2
 * (khác origin, không có header CORS) nên trình duyệt chặn khi XHR đi theo redirect. Route này
 * chạy phía server: gửi Bearer token của người dùng tới gateway, để fetch tự theo redirect rồi
 * stream nội dung về trình duyệt qua cùng origin.
 */
export async function GET(request: Request) {
  const key = new URL(request.url).searchParams.get("key");
  const authorization = request.headers.get("authorization");

  if (!key) {
    return Response.json({ message: "key query param is required" }, { status: 400 });
  }
  if (!authorization) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(
      `${API_BASE_URL}/upload/download?key=${encodeURIComponent(key)}`,
      {
        headers: { Authorization: authorization },
        redirect: "follow",
        cache: "no-store",
      },
    );
  } catch {
    // Gateway/file service không phản hồi: trả JSON ổn định, không lộ stack.
    return Response.json(
      { message: "File service unavailable" },
      { status: 502 },
    );
  }

  if (!upstream.ok || !upstream.body) {
    // Không chuyển tiếp body/content-type của upstream: nó sẽ hiển thị cùng origin với app.
    await upstream.body?.cancel();
    return Response.json(
      { message: "File download failed" },
      {
        status: upstream.ok ? 502 : upstream.status,
        headers: { "x-content-type-options": "nosniff", "cache-control": "private, no-store" },
      },
    );
  }

  const headers = new Headers();
  for (const name of ["content-type", "content-length"]) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  // Tệp do người dùng upload: luôn tải xuống (không render .html/.svg cùng origin với app),
  // không cho trình duyệt đoán kiểu, và chặn script nếu vẫn bị mở.
  const upstreamDisposition = upstream.headers.get("content-disposition");
  const fileName = key.split("/").pop() || "download";
  headers.set(
    "content-disposition",
    upstreamDisposition && /^\s*attachment/i.test(upstreamDisposition)
      ? upstreamDisposition
      : `attachment; filename*=UTF-8''${encodeURIComponent(fileName)}`,
  );
  headers.set("x-content-type-options", "nosniff");
  headers.set("content-security-policy", "default-src 'none'; sandbox");
  headers.set("cache-control", "private, no-store");
  return new Response(upstream.body, { status: 200, headers });
}
