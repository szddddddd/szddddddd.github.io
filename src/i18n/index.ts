import { getLocaleFromPath, type Locale } from '../config/routes';
import { en } from './en';
import { zh } from './zh';

export type { Locale, PageKey } from '../config/routes';
export { getPath, getOppositeLocale as getOppositeLang, primaryRoutes } from '../config/routes';
export type Lang = Locale;
export const i18n = { en, zh } as const;
export function getCopy(lang: Lang) {
  return i18n[lang];
}
export function getLocaleFromUrl(url: URL | string): Locale {
  const pathname = typeof url === 'string' ? new URL(url, 'https://locale.invalid').pathname : url.pathname;
  return getLocaleFromPath(pathname);
}
