"use client";

import { useLocale } from "@/hooks/useLocale.hook";
import { sessionGradingDictionary } from "@/lib/i18n/session-grading.dictionary";

export function useSessionGradingCopy() {
  const { language, setLocale } = useLocale();

  return { ...sessionGradingDictionary[language], language, setLocale };
}
