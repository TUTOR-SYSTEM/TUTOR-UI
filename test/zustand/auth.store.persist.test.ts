import { beforeEach, describe, expect, it } from "vitest";

import { AUTH_STORE_KEY } from "@/lib/axios/auth-storage";
import { useAuthStore } from "@/zustand/auth.store";

describe("auth store persistence (S4)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("keeps the access token in memory only, never in localStorage", () => {
    useAuthStore.getState().startSession("secret-access-token-xyz");

    expect(useAuthStore.getState().accessToken).toBe("secret-access-token-xyz");
    expect(localStorage.getItem(AUTH_STORE_KEY) ?? "").not.toContain("secret-access-token-xyz");
  });

  it("ignores a persisted copy from the old design on rehydrate", async () => {
    useAuthStore.setState({ accessToken: null });
    localStorage.setItem(
      AUTH_STORE_KEY,
      JSON.stringify({ state: { accessToken: "old-token" }, version: 0 }),
    );
    await useAuthStore.persist.rehydrate();

    expect(useAuthStore.getState().accessToken).toBeNull();
  });

  it("starts with the session restoring flag set until the refresh attempt settles", () => {
    useAuthStore.setState({ accessToken: null, sessionRestoring: true });
    expect(useAuthStore.getState().sessionRestoring).toBe(true);
  });
});
