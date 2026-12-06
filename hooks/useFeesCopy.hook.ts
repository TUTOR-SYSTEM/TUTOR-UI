"use client";

import { useLocale } from "@/hooks/useLocale.hook";
import { feesDictionary } from "@/lib/i18n/fees.dictionary";

export function useFeesCopy() {
  const { language, setLocale } = useLocale();

  return { ...feesDictionary[language], language, setLocale };
}
