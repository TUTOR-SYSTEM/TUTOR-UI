"use client";

import { useLocale } from "@/hooks/useLocale.hook";
import { exerciseSubmitDictionary } from "@/lib/i18n/exercise-submit.dictionary";

export function useExerciseSubmitCopy() {
  const { language, setLocale } = useLocale();

  return { ...exerciseSubmitDictionary[language], language, setLocale };
}
