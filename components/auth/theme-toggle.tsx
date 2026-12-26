"use client";

import { Moon, Sun } from "lucide-react";

import { useTheme } from "@/components/providers/theme.provider";
import { Button } from "@/components/ui/button.ui";
import { useAuthCopy } from "@/hooks/useAuthCopy.hook";
import { cn } from "@/lib/utils";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const { shared } = useAuthCopy();

  // Highlight follows `html.dark` (set before hydration) rather than React state, which starts as
  // "light" and would briefly mark the wrong option on a dark first paint.
  const options = [
    {
      value: "light",
      label: shared.themeLight,
      icon: Sun,
      className:
        "bg-card! text-primary shadow-sm dark:bg-transparent! dark:text-muted-foreground dark:shadow-none dark:hover:text-foreground",
    },
    {
      value: "dark",
      label: shared.themeDark,
      icon: Moon,
      className:
        "bg-transparent! text-muted-foreground hover:text-foreground dark:bg-primary/20! dark:text-primary dark:hover:text-primary",
    },
  ] as const;

  return (
    <div
      role="group"
      aria-label={shared.themeToggle}
      className="inline-flex items-center gap-0.5 rounded-full bg-muted p-1"
    >
      {options.map(({ value, label, icon: Icon, className }) => (
        <Button
          key={value}
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={() => setTheme(value)}
          aria-pressed={resolvedTheme === value}
          aria-label={label}
          title={label}
          className={cn("h-6! w-8! rounded-full transition", className)}
        >
          <Icon className="size-3.5" aria-hidden />
        </Button>
      ))}
    </div>
  );
}

export default ThemeToggle;
