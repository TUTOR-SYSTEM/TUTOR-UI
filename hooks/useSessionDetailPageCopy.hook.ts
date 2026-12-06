"use client";

import { useLocale } from "@/hooks/useLocale.hook";
import { sessionDetailPageDictionary } from "@/lib/i18n/session-detail-page.dictionary";

export function useSessionDetailPageCopy() {
  const { language, setLocale } = useLocale();

  return { ...sessionDetailPageDictionary[language], language, setLocale };
}
