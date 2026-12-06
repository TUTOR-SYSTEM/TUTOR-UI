"use client";

import { useLocale } from "@/hooks/useLocale.hook";
import { familyFeesDictionary } from "@/lib/i18n/family-fees.dictionary";

export function useFamilyFeesCopy() {
  const { language, setLocale } = useLocale();

  return { ...familyFeesDictionary[language], language, setLocale };
}
