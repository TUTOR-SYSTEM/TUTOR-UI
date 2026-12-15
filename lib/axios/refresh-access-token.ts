import axios from "axios";

import { postAuthRefresh } from "@/lib/axios/auth-refresh";
import { getAccessToken } from "@/lib/axios/auth-storage";
import { useAuthStore } from "@/zustand/auth.store";

/**
 * - `refreshed`: access token mới đã được lưu.
 * - `rejected`: refresh token bị từ chối (400/401/403 hoặc không hợp lệ) — phiên đã bị xóa.
 * - `failed`: lỗi tạm thời (mạng, 5xx, timeout) — giữ nguyên phiên, thử lại sau.
 */
export type RefreshOutcome = "refreshed" | "rejected" | "failed";

let refreshInFlight: Promise<RefreshOutcome> | null = null;

const isRefreshRejected = (error: unknown): boolean => {
  if (!axios.isAxiosError(error)) return false;
  const status = error.response?.status;
  return status === 400 || status === 401 || status === 403;
};

export const performRefresh = async (): Promise<RefreshOutcome> => {
  try {
    const tokens = await postAuthRefresh();
    useAuthStore.getState().setCredentials({ accessToken: tokens.accessToken });
    return "refreshed";
  } catch (error) {
    if (isRefreshRejected(error)) {
      useAuthStore.getState().clearAuth();
      return "rejected";
    }
    return "failed";
  }
};

const REFRESH_LOCK_NAME = "tutor-auth-refresh";

/**
 * Refresh có khóa giữa các tab (Web Locks API). Tab đến sau chờ tab đang refresh xong; nếu token
 * trong localStorage đã đổi thì dùng luôn token đó, không gọi `/auth/refresh` lần nữa (BE xoay
 * vòng refresh cookie nên lần gọi thứ hai sẽ bị từ chối và đăng xuất).
 */
const refreshAcrossTabs = async (): Promise<RefreshOutcome> => {
  const locks = typeof navigator !== "undefined" ? navigator.locks : undefined;
  if (!locks?.request) return performRefresh();
  const tokenBefore = getAccessToken();
  return locks.request(REFRESH_LOCK_NAME, async () => {
    const tokenNow = getAccessToken();
    if (tokenNow && tokenNow !== tokenBefore) {
      useAuthStore.getState().setCredentials({ accessToken: tokenNow });
      return "refreshed" as const;
    }
    return performRefresh();
  });
};

/** Một phiên refresh dùng chung cho mọi request 401 đồng thời (trong tab và giữa các tab). */
export const refreshAccessTokenViaStore = (): Promise<RefreshOutcome> => {
  if (!refreshInFlight) {
    refreshInFlight = refreshAcrossTabs().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
};
