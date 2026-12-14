import { SUPPORTED_LOCALES, type Locale } from "@/lib/i18n/types";

function isSupportedLocale(value: string): value is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export function detectLocale(
  acceptLanguageHeader?: string | null,
  explicitOverride?: string | null
): Locale {
  if (explicitOverride) {
    const normalized = explicitOverride.trim().toLowerCase().split("-")[0];
    if (isSupportedLocale(normalized)) {
      return normalized;
    }
  }

  if (!acceptLanguageHeader) {
    return "en";
  }

  const parsed = acceptLanguageHeader
    .split(",")
    .map((part) => {
      const [rawTag, ...params] = part.trim().split(";");
      const baseTag = rawTag.trim().toLowerCase().split("-")[0];
      let q = 1.0;
      for (const param of params) {
        const trimmed = param.trim();
        if (trimmed.startsWith("q=")) {
          const parsedQ = Number.parseFloat(trimmed.slice(2));
          if (!Number.isNaN(parsedQ)) {
            q = parsedQ;
          }
        }
      }
      return { baseTag, q };
    })
    .filter((entry) => entry.baseTag.length > 0 && entry.q > 0)
    .sort((a, b) => b.q - a.q);

  for (const entry of parsed) {
    if (isSupportedLocale(entry.baseTag)) {
      return entry.baseTag;
    }
  }

  return "en";
}
