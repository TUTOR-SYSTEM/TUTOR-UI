import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const postAuthRefresh = vi.hoisted(() => vi.fn());
vi.mock("@/lib/axios/auth-refresh", () => ({ postAuthRefresh }));

import { performRefresh, refreshAccessTokenViaStore, restoreSession } from "@/lib/axios/refresh-access-token";
import { useAuthStore } from "@/zustand/auth.store";

const initial = useAuthStore.getState();

const httpError = (status?: number) =>
  Object.assign(new Error("http"), {
    isAxiosError: true,
    response: status === undefined ? undefined : { status },
  });

describe("performRefresh", () => {
  beforeEach(() => {
    postAuthRefresh.mockReset();
    useAuthStore.setState({ ...initial, accessToken: "old-a", user: null }, false);
  });

  it("stores the new access token and keeps the profile on success", async () => {
    useAuthStore.setState({ user: { id: "u1" } as never }, false);
    postAuthRefresh.mockResolvedValue({ accessToken: "new-a" });

    await expect(performRefresh()).resolves.toBe("refreshed");

    expect(useAuthStore.getState().accessToken).toBe("new-a");
    expect(useAuthStore.getState().user).toEqual({ id: "u1" });
  });

  it("ends the session when the refresh cookie is rejected (401)", async () => {
    postAuthRefresh.mockRejectedValue(httpError(401));

    await expect(performRefresh()).resolves.toBe("rejected");
    expect(useAuthStore.getState().accessToken).toBeNull();
  });

  it.each([
    ["rejected (401)", () => Promise.reject(httpError(401))],
    ["successful", () => Promise.resolve({ accessToken: "stale" })],
  ])("keeps a sign-in made while a %s refresh was pending", async (_name, settle) => {
    useAuthStore.setState({ accessToken: null }, false);
    let release!: () => void;
    postAuthRefresh.mockReturnValue(new Promise<void>((r) => (release = r)).then(settle));

    const done = performRefresh();
    useAuthStore.getState().startSession("fresh-login");
    release();

    await expect(done).resolves.toBe("refreshed");
    expect(useAuthStore.getState().accessToken).toBe("fresh-login");
  });

  it.each([403, 404, 429, 500, 503])("ends the session when the server answers %i", async (status) => {
    postAuthRefresh.mockRejectedValue(httpError(status));

    await expect(performRefresh()).resolves.toBe("rejected");
    expect(useAuthStore.getState().accessToken).toBeNull();
  });

  it("ends the session on an invalid refresh response", async () => {
    postAuthRefresh.mockRejectedValue(new Error("Invalid refresh response"));
    await expect(performRefresh()).resolves.toBe("rejected");
  });

  it("keeps the session on a network error", async () => {
    postAuthRefresh.mockRejectedValue(httpError(undefined));
    await expect(performRefresh()).resolves.toBe("failed");
    expect(useAuthStore.getState().accessToken).toBe("old-a");
  });
});

describe("performRefresh when another tab signed in as someone else", () => {
  const tokenOf = (sub: string) => `h.${btoa(JSON.stringify({ sub }))}.s`;
  const assign = vi.fn();

  beforeEach(() => {
    postAuthRefresh.mockReset();
    assign.mockReset();
    vi.stubGlobal("location", { ...window.location, assign });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("drops the old profile and reloads instead of mixing two accounts", async () => {
    useAuthStore.setState({ ...initial, accessToken: tokenOf("A"), user: { id: "A" } as never }, false);
    postAuthRefresh.mockResolvedValue({ accessToken: tokenOf("B") });

    await expect(performRefresh()).resolves.toBe("switched");

    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(assign).toHaveBeenCalledWith("/");
  });

  it("keeps the profile when the account is the same", async () => {
    useAuthStore.setState({ ...initial, accessToken: tokenOf("A"), user: { id: "A" } as never }, false);
    postAuthRefresh.mockResolvedValue({ accessToken: tokenOf("A") });

    await expect(performRefresh()).resolves.toBe("refreshed");
    expect(useAuthStore.getState().user).toEqual({ id: "A" });
    expect(assign).not.toHaveBeenCalled();
  });
});

describe("restoreSession", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    postAuthRefresh.mockReset();
    useAuthStore.setState({ ...initial, accessToken: null }, false);
  });
  afterEach(() => vi.useRealTimers());

  it("retries a temporary failure and restores the session", async () => {
    postAuthRefresh.mockRejectedValueOnce(httpError(undefined)).mockResolvedValue({ accessToken: "a" });
    const done = restoreSession();
    await vi.runAllTimersAsync();
    await done;
    const state = useAuthStore.getState();
    expect([state.accessToken, state.sessionRestoring, state.sessionRestoreFailed]).toEqual(["a", false, false]);
  });

  it("reports a failure, not a sign-out, when the server stays unreachable", async () => {
    postAuthRefresh.mockRejectedValue(httpError(undefined));
    const done = restoreSession();
    await vi.runAllTimersAsync();
    await done;
    expect(postAuthRefresh).toHaveBeenCalledTimes(3);
    expect(useAuthStore.getState().sessionRestoreFailed).toBe(true);
  });

  it("does not retry when there is no session", async () => {
    postAuthRefresh.mockRejectedValue(httpError(401));
    await restoreSession();
    expect(postAuthRefresh).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().sessionRestoreFailed).toBe(false);
  });
});

describe("refreshAccessTokenViaStore", () => {
  beforeEach(() => {
    postAuthRefresh.mockReset();
    useAuthStore.setState({ ...initial, accessToken: "a" }, false);
  });

  it("shares one in-flight refresh between concurrent 401 callers", async () => {
    let resolve!: (v: { accessToken: string }) => void;
    postAuthRefresh.mockReturnValue(new Promise((r) => (resolve = r)));

    const first = refreshAccessTokenViaStore();
    const second = refreshAccessTokenViaStore();
    resolve({ accessToken: "a2" });

    await expect(Promise.all([first, second])).resolves.toEqual(["refreshed", "refreshed"]);
    expect(postAuthRefresh).toHaveBeenCalledTimes(1);
  });

  it("starts a new refresh once the previous one has settled", async () => {
    postAuthRefresh.mockResolvedValue({ accessToken: "a2" });
    await refreshAccessTokenViaStore();

    postAuthRefresh.mockResolvedValue({ accessToken: "a3" });
    await refreshAccessTokenViaStore();

    expect(postAuthRefresh).toHaveBeenCalledTimes(2);
  });
});
