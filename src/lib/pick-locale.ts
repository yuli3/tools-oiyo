import type { Locale } from './i18n';

/** 여섯 언어 문구 중 페이지 언어를 고른다. 빠진 언어는 영어로. */
export function pick(locale: Locale, text: Partial<Record<Locale, string>> & { en: string }): string {
  return text[locale] ?? text.en;
}
