import path from "node:path";
import type { NextConfig } from "next";

/**
 * Host được phép cho `next/image` (ảnh đại diện…). Đặt `IMAGE_REMOTE_HOSTS` lúc build là danh
 * sách hostname cách nhau bằng dấu phẩy, ví dụ `pub-xxxx.r2.dev,res.cloudinary.com`, để chỉ tối ưu
 * ảnh từ bucket của mình. Không đặt thì giữ mặc định cũ (`*.r2.dev` cho phép bucket R2 của bất
 * kỳ ai, nên production nên đặt biến này).
 */
const imageHosts = (process.env.IMAGE_REMOTE_HOSTS?.trim() || "res.cloudinary.com,*.r2.dev")
  .split(",")
  .map((host) => host.trim())
  .filter(Boolean);

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Bắt đầu ở chế độ chỉ báo cáo để không làm hỏng trang; siết dần rồi đổi sang
  // `Content-Security-Policy` khi đã xem log vi phạm.
  {
    key: "Content-Security-Policy-Report-Only",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "connect-src 'self' https: wss:",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  // bun workspace: node_modules của TUTOR-UI là symlink vào ../node_modules/.bun → root phải là workspace root,
  // nếu ghim về TUTOR-UI thì Turbopack không resolve được `next`. Tailwind được ghim base riêng ở postcss.config.mjs.
  // Docker build chỉ có TUTOR-UI (không có workspace root) → ghim về chính nó và xuất standalone.
  ...(process.env.DOCKER_BUILD
    ? { output: "standalone" as const, turbopack: { root: __dirname } }
    : { turbopack: { root: path.resolve(__dirname, "..") } }),
  poweredByHeader: false,
  images: {
    remotePatterns: imageHosts.map((hostname) => ({
      protocol: "https" as const,
      hostname,
    })),
    // Ảnh SVG có thể chứa script: không cho bộ tối ưu ảnh xử lý.
    dangerouslyAllowSVG: false,
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
