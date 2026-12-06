import type { Language } from "@/types";

export type ClassLocationHintDictionary = {
  byClass: string;
  useClassLocation: string;
};

export const classLocationHintDictionary: Record<Language, ClassLocationHintDictionary> = {
  vi: { byClass: "Theo lớp:", useClassLocation: "Dùng địa điểm của lớp" },
  en: { byClass: "From class:", useClassLocation: "Use class location" },
};
