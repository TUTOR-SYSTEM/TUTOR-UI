import {
  AxiosError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const refreshAccessTokenViaStore = vi.hoisted(() => vi.fn());
vi.mock("@/lib/axios/refresh-access-token", () => ({ refreshAccessTokenViaStore }));

import {
  axiosInstance,
  normalizeResponseData,
  pickErrorMessage,
  requestUrlKey,
  shouldSkip401Refresh,
  toApiError,
} from "@/lib/axios/client";
import { ApiError, type ApiErrorResponse } from "@/types";
import { useAuthStore } from "@/zustand/auth.store";

const cfg = (over: Partial<InternalAxiosRequestConfig>) =>
  ({ headers: {}, ...over }) as InternalAxiosRequestConfig;

describe("normalizeResponseData", () => {
  it("returns undefined for empty or non-object bodies", () => {
    expect(normalizeResponseData(undefined)).toBeUndefined();
    expect(normalizeResponseData("html")).toBeUndefined();
  });

  it("passes object bodies through", () => {
    expect(normalizeResponseData({ message: "x" })).toEqual({ message: "x" });
  });
});

describe("pickErrorMessage", () => {
  it("prefers a string `message`", () => {
    expect(pickErrorMessage({ message: "Sai mật khẩu" }, "axios")).toBe("Sai mật khẩu");
  });

  it("joins an array `message`", () => {
    expect(pickErrorMessage({ message: ["a", "b"] })).toBe("a; b");
  });

  it("falls back to `error`, then to Nest `errors`", () => {
    expect(pickErrorMessage({ error: "Bad Request" })).toBe("Bad Request");
    expect(
      pickErrorMessage({ errors: [{ field: "x", message: "m1" }, { field: "y", message: "m2" }] }),
    ).toBe("m1; m2");
  });

  it("uses the axios message when the body has nothing usable", () => {
    expect(pickErrorMessage({}, "Network Error")).toBe("Network Error");
    expect(pickErrorMessage(undefined, "")).toBe("Unexpected network error");
  });
});

describe("toApiError", () => {
  it("wraps status, payload and message from an axios error", () => {
    const axiosErr = {
      message: "Request failed",
      response: { status: 409, data: { message: "Đã tồn tại" } },
    } as unknown as AxiosError<ApiErrorResponse>;
    const err = toApiError(axiosErr);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.statusCode).toBe(409);
    expect(err.message).toBe("Đã tồn tại");
    expect(err.data).toEqual({ message: "Đã tồn tại" });
  });

  it("handles a network failure with no response", () => {
    const err = toApiError({ message: "timeout of 30000ms exceeded" } as unknown as AxiosError<ApiErrorResponse>);
    expect(err.statusCode).toBeUndefined();
    expect(err.message).toBe("timeout of 30000ms exceeded");
  });
});

describe("requestUrlKey", () => {
  it("joins base and path, trimming slashes and lowercasing", () => {
    expect(requestUrlKey(cfg({ baseURL: "http://api/", url: "/Auth/Login/" }))).toBe(
      "http://api/auth/login",
    );
  });
});

describe("shouldSkip401Refresh", () => {
  it("skips refresh for auth endpoints", () => {
    for (const url of ["/auth/login", "/auth/register", "/auth/forgot-password", "/auth/reset-password", "/auth/verify-email", "/users/change-password"]) {
      expect(shouldSkip401Refresh(cfg({ baseURL: "http://api", url }))).toBe(true);
    }
  });

  it("honours the explicit skip401Refresh flag", () => {
    expect(
      shouldSkip401Refresh(cfg({ baseURL: "http://api", url: "/students", skip401Refresh: true } as never)),
    ).toBe(true);
  });

  it("refreshes for ordinary endpoints", () => {
    expect(shouldSkip401Refresh(cfg({ baseURL: "http://api", url: "/students" }))).toBe(false);
  });
});

describe("401 response interceptor", () => {
  let adapterCalls: number;
  // jsdom không điều hướng được, nên giả lập `location.assign` và kiểm tra lời gọi.
  const assign = vi.fn();

  afterEach(() => vi.unstubAllGlobals());

  const unauthorized = (config: InternalAxiosRequestConfig) =>
    new AxiosError(
      "Request failed with status code 401",
      AxiosError.ERR_BAD_REQUEST,
      config,
      undefined,
      {
        data: { message: "Unauthorized" },
        status: 401,
        statusText: "Unauthorized",
        headers: {},
        config,
      },
    );

  /** Luôn 401 (mọi lần gọi). */
  const unauthorizedAdapter = (
    config: InternalAxiosRequestConfig,
  ): Promise<AxiosResponse> => {
    adapterCalls += 1;
    return Promise.reject(unauthorized(config));
  };

  /** 401 lần đầu, 200 sau khi retry bằng token mới. */
  const unauthorizedThenOkAdapter = (
    config: InternalAxiosRequestConfig,
  ): Promise<AxiosResponse> => {
    adapterCalls += 1;
    if (adapterCalls === 1) {
      return Promise.reject(unauthorized(config));
    }
    return Promise.resolve({
      data: { ok: true },
      status: 200,
      statusText: "OK",
      headers: {},
      config,
    });
  };

  const callWith401 = (adapter = unauthorizedAdapter) =>
    axiosInstance.get("/students", { adapter });

  beforeEach(() => {
    refreshAccessTokenViaStore.mockReset();
    adapterCalls = 0;
    assign.mockReset();
    vi.stubGlobal("location", { ...window.location, assign });
    useAuthStore.setState(
      {
        accessToken: "old-a",
        user: { id: "u1" } as never,
        sessionChecked: true,
        mustChangePasswordRequired: false,
      },
      false,
    );
  });

  it("keeps the session when refresh fails transiently (network/5xx/timeout)", async () => {
    refreshAccessTokenViaStore.mockResolvedValue("failed");

    await expect(callWith401()).rejects.toBeInstanceOf(ApiError);

    expect(useAuthStore.getState().accessToken).toBe("old-a");
    expect(useAuthStore.getState().user).toEqual({ id: "u1" });
  });

  it("clears the session and redirects only when refresh is rejected", async () => {
    refreshAccessTokenViaStore.mockResolvedValue("rejected");

    await expect(callWith401()).rejects.toThrow("Session expired");
    expect(assign).toHaveBeenCalledWith("/login");

    expect(useAuthStore.getState().accessToken).toBeNull();
  });

  it("retries once with the rotated token after a successful refresh", async () => {
    refreshAccessTokenViaStore.mockImplementation(async () => {
      useAuthStore.getState().setCredentials({ accessToken: "new-a" });
      return "refreshed";
    });

    const response = await callWith401(unauthorizedThenOkAdapter);

    expect(response.data).toEqual({ ok: true });
    expect(adapterCalls).toBe(2);
    expect(useAuthStore.getState().accessToken).toBe("new-a");
  });

  it("does not resend the request when the cookie now belongs to another account", async () => {
    refreshAccessTokenViaStore.mockResolvedValue("switched");

    await expect(callWith401(unauthorizedThenOkAdapter)).rejects.toBeInstanceOf(ApiError);
    expect(adapterCalls).toBe(1);
  });

  it("does not resend a request of account A with a token of account B", async () => {
    const tokenOf = (sub: string) => `h.${btoa(JSON.stringify({ sub }))}.s`;
    useAuthStore.setState({ accessToken: tokenOf("A") }, false);
    refreshAccessTokenViaStore.mockImplementation(async () => {
      useAuthStore.getState().setCredentials({ accessToken: tokenOf("B") });
      return "refreshed";
    });

    await expect(callWith401(unauthorizedThenOkAdapter)).rejects.toBeInstanceOf(ApiError);
    expect(adapterCalls).toBe(1);
  });
});
