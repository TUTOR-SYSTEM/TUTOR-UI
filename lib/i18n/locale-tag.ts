import { useLocaleStore } from "@/zustand/locale.store";

/** BCP-47 tag for date/number formatting that follows the UI language (works outside React). */
export const currentLocaleTag = (): string =>
  useLocaleStore.getState().language === "en" ? "en-US" : "vi-VN";
