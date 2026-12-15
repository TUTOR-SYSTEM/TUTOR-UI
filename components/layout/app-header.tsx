"use client";

import { Menu, Moon, Palette, Sun } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useTheme } from "@/components/providers/theme.provider";
import { ThemePickerDialog } from "@/components/theme/theme-picker-dialog";
import { LanguageToggle } from "@/components/auth/language-toggle";
import { useAppShellCopy } from "@/hooks/useAppShellCopy.hook";
import { useMobileNavStore } from "@/zustand/mobile-nav.store";

function getPageTitle(
  pathname: string,
  pageTitles: Record<string, string>,
): string {
  const routeTitles: Record<string, string> = {
    "/": pageTitles.overview,
    "/schedule": pageTitles.schedule,
    "/notifications": pageTitles.notifications,
    "/classes": pageTitles.classes,
    "/students": pageTitles.students,
    "/fees": pageTitles.fees,
    "/discussions": pageTitles.discussions,
    "/ai-chat": pageTitles.aiChat,
    "/practice-exams": pageTitles.practiceExams,
    "/settings": pageTitles.settings,
    "/curriculum": pageTitles.curriculum,
    "/grades": pageTitles.grades,
    "/sessions": pageTitles.sessions,
    "/tutors": pageTitles.tutors,
  };

  if (routeTitles[pathname]) return routeTitles[pathname];
  const segment = "/" + pathname.split("/")[1];
  return routeTitles[segment] ?? pageTitles.overview;
}

const AppHeader = () => {
  const [themePickerOpen, setThemePickerOpen] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const pathname = usePathname();
  const { pageTitles, header } = useAppShellCopy();

  const ThemeIcon = resolvedTheme === "dark" ? Moon : Sun;
  const mobileNavOpen = useMobileNavStore((s) => s.open);
  const setMobileNavOpen = useMobileNavStore((s) => s.setOpen);

  return (
    <header className="flex h-16 w-full items-center gap-2 border-b bg-card px-4 sm:gap-4 lg:px-6">
      <button
        type="button"
        aria-label={header.openMenu}
        aria-controls="app-sidebar"
        aria-expanded={mobileNavOpen}
        onClick={() => setMobileNavOpen(true)}
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted transition-colors lg:hidden"
      >
        <Menu className="size-5" />
      </button>

      {/* Page title */}
      <h1 className="min-w-0 flex-1 truncate text-lg font-bold text-foreground sm:text-xl">
        {getPageTitle(pathname, pageTitles)}
      </h1>

      {/* Bell */}

      {/* Secondary controls */}
      <div className="flex shrink-0 items-center gap-1">
        <LanguageToggle />

        <button
          type="button"
          aria-label={header.toggleTheme}
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted transition-colors"
        >
          <ThemeIcon className="size-4" />
        </button>

        <button
          type="button"
          aria-label={header.colorTheme}
          onClick={() => setThemePickerOpen(true)}
          className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted transition-colors"
        >
          <Palette className="size-4" />
        </button>
      </div>

      <ThemePickerDialog
        open={themePickerOpen}
        onClose={() => setThemePickerOpen(false)}
      />
    </header>
  );
};

export default AppHeader;
