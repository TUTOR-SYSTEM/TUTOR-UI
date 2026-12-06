"use client";

import { useLocale } from "@/hooks/useLocale.hook";
import { Button } from "@/components/ui/button.ui";
import { cn } from "@/lib/utils";
import type { Language } from "@/types";

const languageToggleCopy: Record<Language, { code: string; label: string }> = {
  vi: { code: "VI", label: "Tiếng Việt" },
  en: { code: "EN", label: "English" },
};

const languageOrder: Language[] = ["vi", "en"];

export function LanguageToggle() {
  const { language, setLocale } = useLocale();

  return (
    <div
      role="group"
      aria-label="Chuyển ngôn ngữ / Switch language"
      className="inline-flex items-center gap-0.5 rounded-full bg-muted p-1 text-xs font-semibold"
    >
      {languageOrder.map((lang) => {
        const active = language === lang;
        return (
          <Button
            key={lang}
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => setLocale(lang)}
            aria-pressed={active}
            title={languageToggleCopy[lang].label}
            className={cn(
              "h-auto! w-auto! rounded-full px-2.5 py-1 text-xs font-semibold transition hover:bg-transparent!",
              active
                ? "bg-white! text-primary shadow-sm hover:bg-white! dark:bg-card! dark:hover:bg-card!"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {languageToggleCopy[lang].code}
          </Button>
        );
      })}
    </div>
  );
}

export default LanguageToggle;
