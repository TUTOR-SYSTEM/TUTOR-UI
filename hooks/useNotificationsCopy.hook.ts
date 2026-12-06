"use client";

import { useLocale } from "@/hooks/useLocale.hook";
import { notificationsDictionary } from "@/lib/i18n/notifications.dictionary";

export function useNotificationsCopy() {
  const { language, setLocale } = useLocale();

  return { ...notificationsDictionary[language], language, setLocale };
}
