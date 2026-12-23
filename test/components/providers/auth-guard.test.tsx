import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const replace = vi.hoisted(() => vi.fn());
const restoreSession = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("@/lib/axios/refresh-access-token", () => ({
  restoreSession,
  refreshAccessTokenViaStore: vi.fn(),
}));
vi.mock("@/zustand/hydrate", () => ({ useHasHydrated: () => true, useHydrateOnMount: () => undefined }));

import { AuthGuard } from "@/components/providers/auth-guard";
import { useAuthStore } from "@/zustand/auth.store";

const signedOut = { accessToken: null, user: null, sessionRestoring: false };

describe("AuthGuard without an access token", () => {
  beforeEach(() => {
    replace.mockReset();
    restoreSession.mockReset();
  });

  it("offers a retry instead of /login when the session could not be restored", () => {
    useAuthStore.setState({ ...signedOut, sessionRestoreFailed: true }, false);
    render(<AuthGuard>app</AuthGuard>);

    expect(replace).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button"));
    expect(restoreSession).toHaveBeenCalledTimes(1);
  });

  it("goes to /login when there is no session", () => {
    useAuthStore.setState({ ...signedOut, sessionRestoreFailed: false }, false);
    render(<AuthGuard>app</AuthGuard>);

    expect(replace).toHaveBeenCalledWith("/login");
  });
});
