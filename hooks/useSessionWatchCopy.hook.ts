"use client";

import { useLocale } from "@/hooks/useLocale.hook";
import { sessionWatchDictionary } from "@/lib/i18n/session-watch.dictionary";

export function useSessionWatchCopy() {
  const { language, setLocale } = useLocale();

  return { ...sessionWatchDictionary[language], language, setLocale };
}
