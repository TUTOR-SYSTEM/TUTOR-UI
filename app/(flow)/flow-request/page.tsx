import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Request Flow",
};

// Sơ đồ kiến trúc nội bộ, chỉ có khi chạy dev. Khi build production, nhánh này bị loại bỏ nên
// dữ liệu kiến trúc backend không nằm trong JS công khai.
const FlowRequestPage =
  process.env.NODE_ENV !== "production"
    ? dynamic(() => import("@/components/flow-request").then((m) => m.FlowRequestPage))
    : null;

export default function Page() {
  if (!FlowRequestPage) notFound();
  return <FlowRequestPage />;
}
