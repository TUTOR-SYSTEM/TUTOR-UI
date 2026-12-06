"use client";

import { useLocale } from "@/hooks/useLocale.hook";
import { gradeWorkspaceDictionary } from "@/lib/i18n/grade-workspace.dictionary";

export function useGradeWorkspaceCopy() {
  const { language, setLocale } = useLocale();

  return { ...gradeWorkspaceDictionary[language], language, setLocale };
}
