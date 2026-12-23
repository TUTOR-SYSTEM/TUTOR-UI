"use client";

import { useCallback, useEffect, useRef } from "react";

import type { ApiUser } from "@/types";
import { ApiError } from "@/types";
import { apiGet } from "@/lib/axios/query";
import { unwrapApiData } from "@/lib/axios/api-unwrap";
import { clearLegacyAuthTokens } from "@/lib/axios/auth-storage";
import { restoreSession } from "@/lib/axios/refresh-access-token";
import { useAuthStore } from "@/zustand/auth.store";
import { useGlobalStore } from "@/zustand/global.store";
import { useLocaleStore } from "@/zustand/locale.store";
import { useHasHydrated, useHydrateOnMount } from "@/zustand/hydrate";

/**
 * BE báo "phải đổi mật khẩu" theo nhiều kiểu (message, mảng message, hoặc `code` trong body)
 * — nhận diện tập trung thay vì so `err.message` trực tiếp. Chỉ áp dụng cho 403.
 */
function isMustChangePasswordError(error: unknown): boolean {
  if (!(error instanceof ApiError) || error.statusCode !== 403) return false;
  const data = error.data;
  if (data) {
    if (typeof data.code === "string" && data.code === "MUST_CHANGE_PASSWORD") {
      return true;
    }
    const raw = data.message;
    const messages = Array.isArray(raw)
      ? raw
      : typeof raw === "string"
        ? [raw]
        : [];
    if (messages.includes("MUST_CHANGE_PASSWORD")) return true;
  }
  return error.message === "MUST_CHANGE_PASSWORD"; // fallback khi BE chỉ trả message
}

/**
 * `accessToken`/`user` sống trong `useAuthStore` (zustand, xem `zustand/auth.store.ts`); refresh
 * token là cookie httpOnly. Hook này chỉ đọc/ghi, không tự chạy kiểm tra session (việc đó do
 * `AuthProvider` đảm nhiệm, mount một lần ở root layout).
 */
export const useAuth = () => {
  const accessToken = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);
  const sessionChecked = useAuthStore((s) => s.sessionChecked);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const startSession = useAuthStore((s) => s.startSession);
  const sessionRestoring = useAuthStore((s) => s.sessionRestoring);
  const sessionRestoreFailed = useAuthStore((s) => s.sessionRestoreFailed);
  const hasHydrated = useHasHydrated(useAuthStore);

  const clearSession = useCallback(() => clearAuth(), [clearAuth]);

  return {
    accessToken,
    user,
    /** Đã xử lý xong bước kiểm tra token (hoặc không có token để kiểm tra). */
    isAuthReady: hasHydrated && !sessionRestoring && (!accessToken || sessionChecked),
    /** Không khôi phục được phiên vì lỗi tạm thời: chưa thể kết luận là đã đăng xuất. */
    sessionRestoreFailed,
    /**
     * Có access token VÀ server đã trả profile. Chưa có profile (vừa login, đang tải, hoặc lỗi
     * tạm thời) thì chưa coi là đã đăng nhập.
     */
    isAuthenticated: Boolean(accessToken) && sessionChecked && user !== null,
    /** Bắt đầu phiên mới sau login / OAuth (profile cũ bị bỏ, session kiểm tra lại). */
    startSession,
    /** Xóa state phía client. Để thu hồi phía server, gọi `useAuthActions().logout` trước. */
    clearSession,
  };
};

/**
 * Mount một lần ở root layout (`app/layout.tsx`). Rehydrate các zustand store persist
 * (`skipHydration: true` — tránh SSR/CSR mismatch, xem `zustand/hydrate.ts`) rồi xác thực
 * session hiện tại trong nền.
 */
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {

  useHydrateOnMount(useAuthStore);
  useHydrateOnMount(useLocaleStore);
  useHydrateOnMount(useGlobalStore);
  const hasHydrated = useHasHydrated(useAuthStore);

  const setUser = useAuthStore((s) => s.setUser);
  const setSessionChecked = useAuthStore((s) => s.setSessionChecked);
  const setMustChangePasswordRequired = useAuthStore((s) => s.setMustChangePasswordRequired);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  // Chỉ kiểm tra phiên khi có token mà chưa có profile và chưa kiểm tra (mở app, login, OAuth).
  // Không phụ thuộc chuỗi token: interceptor refresh token không làm kiểm tra lại phiên.
  const needsSessionCheck = useAuthStore(
    (s) => Boolean(s.accessToken) && s.user === null && !s.sessionChecked,
  );

  useEffect(() => {
    if (!hasHydrated || !needsSessionCheck) {
      return;
    }

    let cancelled = false;

    // Axios interceptor đã tự refresh khi gặp 401 (refresh cookie). Vì vậy 401 ở đây nghĩa là
    // phiên thật sự hết hạn; lỗi khác (mạng, 5xx, refresh tạm thời lỗi) KHÔNG xóa token —
    // người dùng không bị đăng xuất vì một lần lỗi mạng.
    const verifySession = async () => {
      try {
        const raw = await apiGet<unknown>("/users/detail-user");
        const user = unwrapApiData<ApiUser>(raw);
        if (!cancelled) {
          setUser(user);
          setSessionChecked(true);
        }
      } catch (err) {
        if (cancelled) {
          return;
        }
        if (err instanceof ApiError && err.statusCode === 401) {
          clearAuth();
          return;
        }
        // Phiên hợp lệ nhưng phải đổi mật khẩu trước: profile bị chặn, nên báo guard qua cờ riêng.
        if (isMustChangePasswordError(err)) {
          setMustChangePasswordRequired(true);
        }
        setSessionChecked(true);
      }
    };

    void verifySession();

    return () => {
      cancelled = true;
    };
  }, [hasHydrated, needsSessionCheck, setUser, setSessionChecked, setMustChangePasswordRequired, clearAuth]);

  // Khôi phục phiên khi mở trang: access token không còn lưu localStorage (S4), nên đổi refresh
  // cookie httpOnly lấy access token mới. Có token trong bộ nhớ (hiếm) thì bỏ qua bước này. Xong
  // thì bỏ cờ sessionRestoring để guard quyết định (vào app, hoặc về /login nếu không có phiên).
  // Phải refresh qua khóa giữa các tab: mở lại nhiều tab cùng lúc mà gọi thẳng thì tab sau gửi lại
  // cookie đã xoay vòng, bị 401 hoặc làm server thu hồi cả phiên.
  // Mỗi tab tự refresh; đăng xuất ở một tab thu hồi refresh cookie nên các tab khác cũng bị đăng xuất
  // ở lần gọi API kế tiếp.
  const setSessionRestoring = useAuthStore((s) => s.setSessionRestoring);
  const restoreStarted = useRef(false);
  useEffect(() => {
    if (!hasHydrated || restoreStarted.current) return;
    restoreStarted.current = true;
    clearLegacyAuthTokens();
    if (useAuthStore.getState().accessToken) {
      setSessionRestoring(false);
      return;
    }
    void restoreSession();
  }, [hasHydrated, setSessionRestoring]);

  // `<html lang>` theo ngôn ngữ đang chọn (trình đọc màn hình, dịch tự động, gạch nối).
  const language = useLocaleStore((s) => s.language);
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // Chuyển hướng khi đã đăng nhập nằm ở layout `(auth)`.
  return <>{children}</>;
};
