"use client";

import { useLocale } from "@/hooks/useLocale.hook";
import { classDetailWatchDictionary } from "@/lib/i18n/class-detail-watch.dictionary";

export function useClassDetailWatchCopy() {
  const { language, setLocale } = useLocale();

  return { ...classDetailWatchDictionary[language], language, setLocale };
}
