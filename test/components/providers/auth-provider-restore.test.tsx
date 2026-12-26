import { act, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const postAuthRefresh = vi.hoisted(() => vi.fn());
vi.mock("@/lib/axios/auth-refresh", () => ({ postAuthRefresh }));
vi.mock("@/lib/axios/query", () => ({
  apiGet: vi.fn().mockResolvedValue({ id: "u1" }),
}));

import { AuthProvider } from "@/components/providers/auth.provider";
import { useAuthStore } from "@/zustand/auth.store";

const initial = useAuthStore.getState();

describe("AuthProvider session restore", () => {
  /** Releases the refresh lock held by "another tab". */
  let releaseOtherTab: () => void;

  beforeEach(() => {
    postAuthRefresh.mockReset().mockResolvedValue({ accessToken: "new-a" });
    useAuthStore.setState(initial, true);

    const otherTab = new Promise<void>((resolve) => {
      releaseOtherTab = resolve;
    });
    Object.defineProperty(navigator, "locks", {
      configurable: true,
      value: {
        request: vi.fn(async (_name: string, run: () => Promise<unknown>) => {
          await otherTab;
          return run();
        }),
      },
    });
  });

  afterEach(() => {
    Reflect.deleteProperty(navigator, "locks");
  });

  it("waits for another tab's refresh before using the refresh cookie", async () => {
    render(<AuthProvider>app</AuthProvider>);
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));

    // Refreshing now would replay the cookie the other tab is rotating and revoke the session.
    expect(postAuthRefresh).not.toHaveBeenCalled();
    expect(navigator.locks.request).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().sessionRestoring).toBe(true);

    releaseOtherTab();

    await waitFor(() =>
      expect(useAuthStore.getState().sessionRestoring).toBe(false),
    );
    expect(postAuthRefresh).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().accessToken).toBe("new-a");
  });
});
