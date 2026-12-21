import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AUTH_STORE_KEY, clearLegacyAuthTokens } from "@/lib/axios/auth-storage";

describe("auth-storage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("clearLegacyAuthTokens removes the old separate access/refresh keys", () => {
    localStorage.setItem("accessToken", "a");
    localStorage.setItem("refreshToken", "r");
    clearLegacyAuthTokens();
    expect(localStorage.getItem("accessToken")).toBeNull();
    expect(localStorage.getItem("refreshToken")).toBeNull();
  });

  it("clearLegacyAuthTokens drops the old persisted auth-store copy that held the access token (S4)", () => {
    localStorage.setItem(
      AUTH_STORE_KEY,
      JSON.stringify({ state: { accessToken: "access-1" }, version: 0 }),
    );
    clearLegacyAuthTokens();
    expect(localStorage.getItem(AUTH_STORE_KEY)).toBeNull();
  });

  it("swallows storage errors", () => {
    vi.spyOn(localStorage, "removeItem").mockImplementation(() => {
      throw new Error("denied");
    });
    expect(() => clearLegacyAuthTokens()).not.toThrow();
  });
});
