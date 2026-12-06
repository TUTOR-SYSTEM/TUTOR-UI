"use client";

import { useLocale } from "@/hooks/useLocale.hook";
import { classLocationHintDictionary } from "@/lib/i18n/class-location-hint.dictionary";

export function useClassLocationHintCopy() {
  const { language, setLocale } = useLocale();

  return { ...classLocationHintDictionary[language], language, setLocale };
}
