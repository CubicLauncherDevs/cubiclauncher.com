import { addMessages, init, json as svelteJson, locale as svelteLocale, t as svelteT } from 'svelte-i18n';
import { browser } from '$app/environment';
import type { Readable } from 'svelte/store';
import es from './es.json';

export const SUPPORTED_LOCALES = ['es', 'en', 'fr', 'de', 'ru', 'uk', 'ja'] as const;
export type AppLocale = typeof SUPPORTED_LOCALES[number];

export function isSupportedLocale(value: string): value is AppLocale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

const dateLocaleMap: Record<AppLocale, string> = {
  es: 'es-ES',
  en: 'en-US',
  fr: 'fr-FR',
  de: 'de-DE',
  ru: 'ru-RU',
  uk: 'uk-UA',
  ja: 'ja-JP'
};

export function getDateLocale(localeCode: string | null | undefined): string {
  return dateLocaleMap[(localeCode ?? 'es') as AppLocale] ?? 'es-ES';
}

type MessageFormatter = (id: string | { id: string; locale?: string; format?: string; default?: string; values?: Record<string, string | number | boolean | Date | null | undefined> }, options?: { locale?: string; format?: string; default?: string; values?: Record<string, string | number | boolean | Date | null | undefined> }) => string;

const localeLoaders: Record<Exclude<AppLocale, 'es'>, () => Promise<{ default: unknown }>> = {
  en: () => import('./en.json'),
  fr: () => import('./fr.json'),
  de: () => import('./de.json'),
  ru: () => import('./ru.json'),
  uk: () => import('./uk.json'),
  ja: () => import('./ja.json')
};

const loadedLocales = new Set<AppLocale>(['es']);
const pendingLocales = new Map<AppLocale, Promise<void>>();

function loadLocale(localeCode: AppLocale): Promise<void> {
  if (loadedLocales.has(localeCode)) return Promise.resolve();

  const pending = pendingLocales.get(localeCode);
  if (pending) return pending;

  const loader = localeLoaders[localeCode as Exclude<AppLocale, 'es'>];
  const promise = loader()
    .then(({ default: messages }) => {
      addMessages(localeCode, messages as typeof es);
      loadedLocales.add(localeCode);
    })
    .finally(() => {
      pendingLocales.delete(localeCode);
    });

  pendingLocales.set(localeCode, promise);
  return promise;
}

addMessages('es', es);

function detectBrowserLocale(): AppLocale | null {
  if (!browser) return null;

  try {
    const candidates = navigator.languages?.length ? navigator.languages : [navigator.language];
    for (const lang of candidates) {
      const prefix = lang.split('-')[0].toLowerCase();
      if (isSupportedLocale(prefix)) return prefix;
    }
  } catch {
    // ignore navigator errors
  }

  return null;
}

function detectInitialLocale(): AppLocale {
  // Prefer user choice, then browser language, then fallback.
  try {
    const stored = browser ? localStorage.getItem('locale') : null;
    if (stored && isSupportedLocale(stored)) return stored;
  } catch {
    // ignore storage errors
  }

  const fromBrowser = detectBrowserLocale();
  if (fromBrowser) return fromBrowser;

  return 'es';
}

const initialLocale = detectInitialLocale();

init({
  fallbackLocale: 'es',
  initialLocale,
  warnOnMissingMessages: true
});

if (browser && initialLocale !== 'es') {
  void loadLocale(initialLocale);
}

export const t = svelteT as Readable<MessageFormatter>;
/** Resolve a message holding an object (e.g. article texts) without the string formatter. */
export const json = svelteJson as Readable<<T = unknown>(id: string, locale?: string) => T | undefined>;
export { svelteLocale as currentLocale, svelteLocale as locale };

export async function setLocale(localeCode: string) {
  if (!isSupportedLocale(localeCode)) return;

  await loadLocale(localeCode);
  svelteLocale.set(localeCode);
  if (browser) {
    localStorage.setItem('locale', localeCode);
    document.documentElement.lang = localeCode;
  }
}
