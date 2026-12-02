"use client";

import { useMemo } from "react";

import { decodeJwtPayload } from "@/lib/auth/jwt-payload";
import { useAuthStore } from "@/zustand/auth.store";

/**
 * Id (sub claim) của người dùng đang đăng nhập, hoặc null khi chưa xác định được.
 * Role lấy từ profile đã tải (`user.role`), hoặc từ claim `role` của JWT khi profile chưa sẵn sàng
 * (vd profile lỗi/chậm) — giống `useCurrentUserRole`, để không mất id khi profile chưa về.
 */
export function useCurrentUserId(): string | null {
  const accessToken = useAuthStore((s) => s.accessToken);
  const profileRole = useAuthStore((s) => s.user?.role);
  return useMemo(() => {
    if (!accessToken) return null;
    const claims = decodeJwtPayload<{ sub?: string; role?: string }>(accessToken);
    const role = profileRole ?? claims?.role;
    if (!role) return null;
    return claims?.sub ?? null;
  }, [accessToken, profileRole]);
}
