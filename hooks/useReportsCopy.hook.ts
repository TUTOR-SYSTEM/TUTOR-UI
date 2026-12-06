"use client";

import { useLocale } from "@/hooks/useLocale.hook";
import { reportsDictionary } from "@/lib/i18n/reports.dictionary";

export function useReportsCopy() {
  const { language, setLocale } = useLocale();

  return { ...reportsDictionary[language], language, setLocale };
}
