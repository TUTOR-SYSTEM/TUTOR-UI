import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

import { ApiError, ApiErrorResponse } from "@/types";
import {
  refreshAccessTokenViaStore,
  type RefreshOutcome,
} from "@/lib/axios/refresh-access-token";
import { isDifferentAccount } from "@/lib/auth/jwt-payload";
import { API_BASE_URL } from "@/lib/config";
import { useAuthStore } from "@/zustand/auth.store";
import { useLocaleStore } from "@/zustand/locale.store";

export const normalizeResponseData = (
  data: unknown,
): ApiErrorResponse | undefined => {
  if (!data || typeof data !== "object") {
    return undefined;
  }
  return data as ApiErrorResponse;
};

/** Human-readable summary; full payload stays on `ApiError.data`. */
export const pickErrorMessage = (
  data: ApiErrorResponse | undefined,
  axiosMessage?: string,
): string => {
  if (data) {
    if (typeof data.message === "string" && data.message.length > 0) {
      return data.message;
    }
    if (Array.isArray(data.message)) {
      const parts = data.message.filter(
        (m): m is string => typeof m === "string" && m.length > 0,
      );
      if (parts.length > 0) {
        return parts.join("; ");
      }
    }
    if (typeof data.error === "string" && data.error.length > 0) {
      return data.error;
    }
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      const parts = data.errors
        .map((e) => e.message)
        .filter((m): m is string => typeof m === "string" && m.length > 0);
      if (parts.length > 0) {
        return parts.join("; ");
      }
    }
  }
  if (axiosMessage && axiosMessage.length > 0) {
    return axiosMessage;
  }
  return "Unexpected network error";
};

export const toApiError = (error: AxiosError<ApiErrorResponse>): ApiError => {
  const statusCode = error.response?.status;
  const data = normalizeResponseData(error.response?.data);
  const message = pickErrorMessage(data, error.message);
  return new ApiError(message, statusCode, data);
};

type RequestConfig401 = InternalAxiosRequestConfig & {
  skip401Refresh?: boolean;
  _retry401?: boolean;
};

export const requestUrlKey = (config: InternalAxiosRequestConfig): string => {
  const base = (config.baseURL ?? "").replace(/\/$/, "");

  const path = String(config.url ?? "")
    .replace(/^\//, "")
    .replace(/\/$/, "");

  return `${base}/${path}`.toLowerCase();
};

export const shouldSkip401Refresh = (
  config: InternalAxiosRequestConfig,
): boolean => {
  const c = config as RequestConfig401;
  if (c.skip401Refresh) {
    return true;
  }
  const key = requestUrlKey(config);
  return (
    key.includes("/auth/login") ||
    key.includes("/auth/register") ||
    key.includes("/auth/forgot-password") ||
    key.includes("/auth/reset-password") ||
    key.includes("/auth/verify-email") ||
    key.includes("/auth/verify-otp") ||
    key.includes("/auth/resend-verify-email") ||
    // Sai mật khẩu hiện tại: BE trả 401 nhưng phiên vẫn hợp lệ — không refresh/đăng xuất.
    key.includes("/users/change-password")
  );
};

export const redirectToLogin = (): void => {
  if (typeof window === "undefined") {
    return;
  }
  if (window.location.pathname.startsWith("/login")) {
    return;
  }
  window.location.assign("/login");
};

export { API_BASE_URL };

/** `withCredentials`: refresh token là cookie httpOnly của gateway (`/auth/refresh`, `/auth/logout`). */
export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30_000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const bearerOf = (header: unknown): string => {
  const value = typeof header === "string" ? header : "";
  return value.startsWith("Bearer ") ? value.slice("Bearer ".length) : "";
};

axiosInstance.interceptors.request.use((config) => {
  if (typeof window === "undefined") {
    return config;
  }

  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  config.headers["Accept-Language"] = useLocaleStore.getState().language;

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError<ApiErrorResponse>(error)) {
      if (error instanceof ApiError) {
        return Promise.reject(error);
      }
      if (error instanceof Error) {
        return Promise.reject(
          new ApiError(error.message || "Unexpected network error"),
        );
      }
      return Promise.reject(new ApiError("Unexpected network error"));
    }

    if (!error.config) {
      return Promise.reject(toApiError(error));
    }

    const config = error.config as RequestConfig401;
    const status = error.response?.status;

    if (
      status === 401 &&
      typeof window !== "undefined" &&
      !shouldSkip401Refresh(config)
    ) {
      if (config._retry401) {
        useAuthStore.getState().clearAuth();
        redirectToLogin();
        return Promise.reject(toApiError(error));
      }

      // Request này gửi bằng access token cũ mà store đã có token mới (một 401 khác vừa refresh
      // xong): retry ngay với token hiện tại, không gọi refresh lần nữa.
      const current = useAuthStore.getState().accessToken;
      const alreadyRotated =
        Boolean(current) && bearerOf(config.headers?.Authorization) !== current;

      let outcome: RefreshOutcome = "refreshed";
      if (!alreadyRotated) {
        outcome = await refreshAccessTokenViaStore();
      }
      if (outcome === "rejected") {
        // Refresh token bị từ chối: phiên thực sự hết hạn → xóa phiên và về /login.
        useAuthStore.getState().clearAuth();
        redirectToLogin();
        return Promise.reject(
          new ApiError(
            "Session expired. Please sign in again.",
            401,
            normalizeResponseData(error.response?.data),
          ),
        );
      }
      if (outcome === "failed" || outcome === "switched") {
        // Không có response (mạng/timeout): giữ nguyên phiên để lần gọi sau refresh lại,
        // chỉ reject request hiện tại — không đăng xuất người dùng. `switched`: trang đang tải lại
        // theo tài khoản mới.
        return Promise.reject(toApiError(error));
      }

      const token = useAuthStore.getState().accessToken;
      // Request do tài khoản cũ gửi: không được chạy lại dưới tài khoản khác.
      if (isDifferentAccount(bearerOf(config.headers?.Authorization), token)) {
        return Promise.reject(toApiError(error));
      }
      config._retry401 = true;
      config.headers = config.headers ?? {};
      config.headers.Authorization = token ? `Bearer ${token}` : undefined;

      try {
        return await axiosInstance.request(config);
      } catch (retryErr) {
        if (axios.isAxiosError<ApiErrorResponse>(retryErr)) {
          return Promise.reject(toApiError(retryErr));
        }
        throw retryErr;
      }
    }

    return Promise.reject(toApiError(error));
  },
);
