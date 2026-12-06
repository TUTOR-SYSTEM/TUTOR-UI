"use client";

import { useLocale } from "@/hooks/useLocale.hook";
import { aiChatDictionary } from "@/lib/i18n/ai-chat.dictionary";

export function useAiChatCopy() {
  const { language, setLocale } = useLocale();

  return { ...aiChatDictionary[language], language, setLocale };
}
