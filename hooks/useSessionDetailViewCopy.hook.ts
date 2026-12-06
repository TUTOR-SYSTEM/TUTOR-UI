"use client";

import { useLocale } from "@/hooks/useLocale.hook";
import { sessionDetailViewDictionary } from "@/lib/i18n/session-detail-view.dictionary";

export function useSessionDetailViewCopy() {
  const { language, setLocale } = useLocale();

  return { ...sessionDetailViewDictionary[language], language, setLocale };
}
