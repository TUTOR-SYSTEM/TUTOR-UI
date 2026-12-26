import axios from "axios";

import { isDifferentAccount } from "@/lib/auth/jwt-payload";
import { postAuthRefresh } from "@/lib/axios/auth-refresh";
import { useAuthStore } from "@/zustand/auth.store";

/**
 * - `refreshed`: access token mới đã được lưu.
 * - `rejected`: server trả lỗi (mọi HTTP status) hoặc response không hợp lệ — phiên đã bị xóa.
 * - `failed`: không nhận được response (mạng, timeout) — giữ nguyên phiên, thử lại sau.
 * - `switched`: cookie nay thuộc tài khoản khác (đăng nhập ở tab khác) — phiên cũ của tab đã bị xóa và
 *   trang đang tải lại. Không được gửi lại request cũ, vì nó sẽ chạy dưới tài khoản mới.
 */
export type RefreshOutcome = "refreshed" | "rejected" | "failed" | "switched";

let refreshInFlight: Promise<RefreshOutcome> | null = null;

const isRefreshRejected = (error: unknown): boolean => {
  // Không có response (mất mạng, timeout) thì chưa biết phiên còn hay hết; mọi trường hợp khác là
  // refresh thất bại.
  return !axios.isAxiosError(error) || error.response !== undefined;
};

export const performRefresh = async (): Promise<RefreshOutcome> => {
  const previous = useAuthStore.getState().accessToken;
  // Người dùng vừa đăng nhập trong lúc chờ refresh: kết quả này thuộc phiên cũ, không được ghi đè
  // hay xóa phiên mới.
  const hasNewerSession = () => {
    const current = useAuthStore.getState().accessToken;
    return current !== null && current !== previous;
  };
  try {
    const tokens = await postAuthRefresh();
    if (hasNewerSession()) return "refreshed";
    if (isDifferentAccount(previous, tokens.accessToken)) {
      // Tải lại cả trang để bỏ hết profile, cache và socket của tài khoản cũ; trang mới tự khôi phục
      // phiên từ cookie.
      useAuthStore.getState().clearAuth();
      window.location.assign("/");
      return "switched";
    }
    useAuthStore.getState().setCredentials({ accessToken: tokens.accessToken });
    return "refreshed";
  } catch (error) {
    if (hasNewerSession()) return "refreshed";
    if (isRefreshRejected(error)) {
      useAuthStore.getState().clearAuth();
      return "rejected";
    }
    return "failed";
  }
};

const REFRESH_LOCK_NAME = "tutor-auth-refresh";

/**
 * Refresh có khóa giữa các tab (Web Locks API), để các tab không refresh cùng lúc. Access token
 * không còn chia sẻ qua localStorage (S4), nên mỗi tab refresh bằng refresh cookie. Lần khóa
 * chạy tuần tự nên tab sau nhận cookie đã xoay vòng của tab trước, không bị từ chối.
 */
const refreshAcrossTabs = async (): Promise<RefreshOutcome> => {
  const locks = typeof navigator !== "undefined" ? navigator.locks : undefined;
  if (!locks?.request) return performRefresh();
  return locks.request(REFRESH_LOCK_NAME, () => performRefresh());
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

/** Chờ trước mỗi lần thử lại khi khôi phục phiên gặp lỗi tạm thời. */
export const RESTORE_RETRY_DELAYS_MS = [1_000, 2_000];

/**
 * Khôi phục phiên khi mở trang (hoặc khi bấm "Thử lại"). Lỗi mạng/timeout không có nghĩa
 * là hết phiên: thử lại vài lần, vẫn lỗi thì bật `sessionRestoreFailed` để `AuthGuard` báo lỗi thay vì
 * đưa người dùng về /login.
 */
export const restoreSession = async (): Promise<void> => {
  const store = useAuthStore.getState();
  store.setSessionRestoring(true);
  let outcome = await refreshAccessTokenViaStore();
  for (const delay of RESTORE_RETRY_DELAYS_MS) {
    // Có token nghĩa là người dùng vừa tự đăng nhập trong lúc chờ.
    if (outcome !== "failed" || useAuthStore.getState().accessToken) break;
    await new Promise((resolve) => setTimeout(resolve, delay));
    if (useAuthStore.getState().accessToken) break;
    outcome = await refreshAccessTokenViaStore();
  }
  // Đang chuyển trang: giữ trạng thái chờ để guard không điều hướng về /login.
  if (outcome === "switched") return;
  store.setSessionRestoreFailed(outcome === "failed");
  store.setSessionRestoring(false);
};
