import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const router = vi.hoisted(() => ({ replace: vi.fn() }));
const nav = vi.hoisted(() => ({ pathname: "/login" }));
vi.mock("next/navigation", () => ({
  useRouter: () => router,
  usePathname: () => nav.pathname,
}));

const auth = vi.hoisted(() => ({ isAuthenticated: false }));
vi.mock("@/hooks", () => ({ useAuth: () => auth }));

import AuthLayout from "@/app/(auth)/auth.layout";

describe("(auth) layout", () => {
  beforeEach(() => {
    router.replace.mockReset();
    nav.pathname = "/login";
  });

  it("sends a signed-in user home and hides the auth page", () => {
    auth.isAuthenticated = true;
    render(<AuthLayout><p>login page</p></AuthLayout>);
    expect(router.replace).toHaveBeenCalledWith("/");
    expect(screen.queryByText("login page")).not.toBeInTheDocument();
  });

  it("keeps the verify-email page for a signed-in user so the result is visible", () => {
    auth.isAuthenticated = true;
    nav.pathname = "/verify-email";
    render(<AuthLayout><p>verify result</p></AuthLayout>);
    expect(router.replace).not.toHaveBeenCalled();
    expect(screen.getByText("verify result")).toBeInTheDocument();
  });

  it("shows the auth page when nobody is signed in", () => {
    auth.isAuthenticated = false;
    render(<AuthLayout><p>login page</p></AuthLayout>);
    expect(router.replace).not.toHaveBeenCalled();
    expect(screen.getByText("login page")).toBeInTheDocument();
  });
});
