import { notFound } from "next/navigation";

import ApiGapsPage from "@/components/api-gaps/api-gaps-page";

export default function Page() {
  // Chặn ở server component để hook trong client component luôn chạy trước mọi lệnh return.
  if (process.env.NODE_ENV === "production") notFound();

  return <ApiGapsPage />;
}
