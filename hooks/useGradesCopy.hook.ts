"use client";

import { useLocale } from "@/hooks/useLocale.hook";
import { gradesDictionary } from "@/lib/i18n/grades.dictionary";

export function useGradesCopy() {
  const { language, setLocale } = useLocale();

  return { ...gradesDictionary[language], language, setLocale };
}
