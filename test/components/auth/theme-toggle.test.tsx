import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AuthScreen } from "@/components/auth/auth-ui";
import {
  THEME_STORAGE_KEY,
  ThemeProvider,
} from "@/components/providers/theme.provider";
import { authDictionary } from "@/lib/i18n/auth.dictionary";
import { DEFAULT_LANGUAGE } from "@/types";

const t = authDictionary[DEFAULT_LANGUAGE].shared;

const renderScreen = () =>
  render(
    <ThemeProvider>
      <AuthScreen>form</AuthScreen>
    </ThemeProvider>,
  );

describe("ThemeToggle on the auth screen", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("switches to dark and back, and remembers the choice", async () => {
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    renderScreen();
    // ThemeProvider applies the stored theme in a timeout; let it settle first.
    await act(() => new Promise((resolve) => setTimeout(resolve, 10)));

    fireEvent.click(screen.getByRole("button", { name: t.themeDark }));
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(
      screen.getByRole("button", { name: t.themeDark }),
    ).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByRole("button", { name: t.themeLight }));
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });

  it("shows the stored dark theme as active on load", async () => {
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    renderScreen();

    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: t.themeDark }),
      ).toHaveAttribute("aria-pressed", "true"),
    );
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });
});
