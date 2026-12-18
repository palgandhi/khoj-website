export type Locale = "en" | "gu" | "hi";

export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_OPTIONS: {
  code: Locale;
  shortLabel: string;
  nativeName: string;
}[] = [
  { code: "en", shortLabel: "EN", nativeName: "English" },
  { code: "gu", shortLabel: "ગુજ", nativeName: "ગુજરાતી" },
  { code: "hi", shortLabel: "हिं", nativeName: "हिन्दी" },
];

export function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "gu" || value === "hi";
}
