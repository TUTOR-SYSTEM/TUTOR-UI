import dynamic from "next/dynamic";
import { notFound } from "next/navigation";

// Công cụ nội bộ, chỉ có khi chạy dev. Khi build production, nhánh này bị loại bỏ nên báo cáo
// API (đường dẫn controller backend) không nằm trong JS công khai.
const ApiGapsPage =
  process.env.NODE_ENV !== "production"
    ? dynamic(() => import("@/components/api-gaps/api-gaps-page"))
    : null;

export default function Page() {
  if (!ApiGapsPage) notFound();
  return <ApiGapsPage />;
}
