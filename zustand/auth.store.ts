import { create } from "zustand";
import { createJSONStorage, devtools, persist } from "zustand/middleware";

import type { ApiUser } from "@/types";
import {
  AUTH_STORE_KEY,
  clearLegacyAuthTokens,
} from "@/lib/axios/auth-storage";
import { DEVTOOLS_CONNECTION_NAME } from "./devtools";
import { safeStorage } from "./storage";

/**
 * Access token chỉ nằm trong bộ nhớ (S4): không ghi vào localStorage, nên script chạy cùng origin
 * (XSS) không đọc được token sau khi tab đóng hoặc trang tải lại. Refresh token là cookie httpOnly
 * do gateway set (`path=/auth`) — `lib/axios/auth-refresh.ts`. Mở lại trang thì `AuthProvider`
 * đổi cookie đó lấy access token mới.
 */
export type AuthState = {
  accessToken: string | null;
  user: ApiUser | null;
  /** Đã xử lý xong bước kiểm tra session (sau khi tải profile). Không persist. */
  sessionChecked: boolean;
  /** Server từ chối profile vì phải đổi mật khẩu lần đầu (403 MUST_CHANGE_PASSWORD). Không persist. */
  mustChangePasswordRequired: boolean;
  /** Đang thử khôi phục phiên bằng refresh cookie lúc mở trang. Không persist. */
  sessionRestoring: boolean;
  /** Chưa khôi phục được phiên vì lỗi tạm thời (mạng, 429, 5xx); phiên có thể vẫn còn. Không persist. */
  sessionRestoreFailed: boolean;
};

export type AuthActions = {
  /** Phiên mới (login / OAuth): reset profile, buộc kiểm tra lại session. */
  startSession: (accessToken: string) => void;
  /** Làm mới access token (refresh): giữ nguyên profile đang có. */
  setCredentials: (payload: { accessToken: string }) => void;
  patchAccessToken: (accessToken: string) => void;
  setUser: (user: ApiUser) => void;
  setSessionChecked: (checked: boolean) => void;
  setMustChangePasswordRequired: (required: boolean) => void;
  setSessionRestoring: (restoring: boolean) => void;
  setSessionRestoreFailed: (failed: boolean) => void;
  clearAuth: () => void;
};

const initialState: AuthState = {
  accessToken: null,
  user: null,
  sessionChecked: false,
  mustChangePasswordRequired: false,
  sessionRestoring: true,
  sessionRestoreFailed: false,
};

export const useAuthStore = create<AuthState & AuthActions>()(
  devtools(
    persist(
      (set) => ({
        ...initialState,

        startSession: (accessToken) =>
          set(
            { accessToken, user: null, sessionChecked: false, mustChangePasswordRequired: false },
            false,
            "auth/startSession",
          ),

        setCredentials: ({ accessToken }) =>
          set({ accessToken }, false, "auth/setCredentials"),

        patchAccessToken: (accessToken) =>
          set({ accessToken }, false, "auth/patchAccessToken"),

        setUser: (user) => set({ user }, false, "auth/setUser"),

        setSessionChecked: (sessionChecked) =>
          set({ sessionChecked }, false, "auth/setSessionChecked"),

        setMustChangePasswordRequired: (mustChangePasswordRequired) =>
          set({ mustChangePasswordRequired }, false, "auth/setMustChangePasswordRequired"),

        setSessionRestoring: (sessionRestoring) =>
          set({ sessionRestoring }, false, "auth/setSessionRestoring"),

        setSessionRestoreFailed: (sessionRestoreFailed) =>
          set({ sessionRestoreFailed }, false, "auth/setSessionRestoreFailed"),

        clearAuth: () => {
          // Xóa token còn sót trong localStorage (bản persist cũ có access token).
          clearLegacyAuthTokens();
          set(
            { ...initialState, sessionChecked: true, sessionRestoring: false },
            false,
            "auth/clearAuth",
          );
        },
      }),
      {
        name: AUTH_STORE_KEY,
        storage: createJSONStorage(() => safeStorage),
        // Không persist gì: access token chỉ trong bộ nhớ (S4). Bản persist cũ (có token) bị bỏ qua.
        partialize: () => ({}),
        merge: (_persisted, current) => current,
        // Tự rehydrate trong effect (xem `zustand/hydrate.ts`) để tránh
        // SSR/CSR mismatch — server không có `localStorage`.
        skipHydration: true,
      },
    ),
    {
      name: DEVTOOLS_CONNECTION_NAME,
      store: "auth",
      enabled: process.env.NODE_ENV !== "production",
    },
  ),
);
