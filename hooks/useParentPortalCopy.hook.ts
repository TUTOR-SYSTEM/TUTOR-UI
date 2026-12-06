"use client";

import { useLocale } from "@/hooks/useLocale.hook";
import { parentPortalDictionary } from "@/lib/i18n/parent-portal.dictionary";

export function useParentPortalCopy() {
  const { language, setLocale } = useLocale();

  return { ...parentPortalDictionary[language], language, setLocale };
}
