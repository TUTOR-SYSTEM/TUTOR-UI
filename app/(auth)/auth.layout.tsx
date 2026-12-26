"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useAuth } from "@/hooks";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  // Người đang đăng nhập mở link xác minh trong email vẫn phải thấy kết quả.
  const redirectHome = isAuthenticated && pathname !== "/verify-email";

  useEffect(() => {
    if (redirectHome) {
      router.replace("/");
    }
  }, [redirectHome, router]);

  if (redirectHome) return null;

  return <>{children}</>;
}
