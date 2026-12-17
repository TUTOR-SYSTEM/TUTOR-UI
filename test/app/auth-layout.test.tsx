import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const router = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const auth = vi.hoisted(() => ({ isAuthenticated: false }));
vi.mock("@/hooks", () => ({ useAuth: () => auth }));

import AuthLayout from "@/app/(auth)/auth.layout";

describe("(auth) layout", () => {
  beforeEach(() => {
    router.replace.mockReset();
  });

  it("sends a signed-in user home and hides the auth page", () => {
    auth.isAuthenticated = true;
    render(<AuthLayout><p>login page</p></AuthLayout>);
    expect(router.replace).toHaveBeenCalledWith("/");
    expect(screen.queryByText("login page")).not.toBeInTheDocument();
  });

  it("shows the auth page when nobody is signed in", () => {
    auth.isAuthenticated = false;
    render(<AuthLayout><p>login page</p></AuthLayout>);
    expect(router.replace).not.toHaveBeenCalled();
    expect(screen.getByText("login page")).toBeInTheDocument();
  });
});
