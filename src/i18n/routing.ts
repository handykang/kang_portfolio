import { defineRouting } from "next-intl/routing";
import { LOCALES } from "./constant";

export const routing = defineRouting({
  locales: LOCALES,
  localePrefix: "as-needed",
  defaultLocale: "ko",
  localeDetection: false,
});

/**
 * 언어별 첫 화면 주소.
 * 정적 export 는 `/` 가 `/ko/` 로 리다이렉트되므로 `/ko/` 가 정본이다.
 */
export function localePath(locale: (typeof LOCALES)[number]) {
  if (process.env.NEXT_PUBLIC_STATIC_EXPORT) return `/${locale}/`;
  return locale === routing.defaultLocale ? "/" : `/${locale}`;
}
