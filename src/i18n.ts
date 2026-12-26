import { useSyncExternalStore } from 'react';

// Los idiomas del sitio. El hebreo se lee de derecha a izquierda: con `dir` el navegador espeja
// la página entera.
export const languages = [
  { code: 'es', short: 'ES', name: 'Español', dir: 'ltr' },
  { code: 'en', short: 'EN', name: 'English', dir: 'ltr' },
  { code: 'he', short: 'עב', name: 'עברית', dir: 'rtl' },
] as const;

export type Lang = (typeof languages)[number]['code'];

/** Una frase en los tres idiomas, tal como está en texts.json. */
export type Phrase = Record<Lang, string>;

/** La misma estructura, con cada frase ya resuelta a un solo idioma. */
export type Localized<T> = T extends Phrase
  ? string
  : T extends readonly (infer Item)[]
    ? Localized<Item>[]
    : T extends object
      ? { [Key in keyof T]: Localized<T[Key]> }
      : T;

export function localize<T>(node: T, lang: Lang): Localized<T>;
export function localize(node: unknown, lang: Lang): unknown {
  if (Array.isArray(node)) return node.map((item) => localize(item, lang));
  if (node === null || typeof node !== 'object') return node;
  if ('es' in node && 'en' in node && 'he' in node) return node[lang];
  return Object.fromEntries(Object.entries(node).map(([key, value]) => [key, localize(value, lang)]));
}

const KEY = 'idioma';
const listeners = new Set<() => void>();

// Arranca en español, salvo que la persona ya haya elegido otro idioma en este navegador.
function saved(): Lang {
  try {
    return languages.find(({ code }) => code === localStorage.getItem(KEY))?.code ?? 'es';
  } catch {
    return 'es'; // sin acceso al almacenamiento (navegación privada estricta)
  }
}

let current = saved();

function apply() {
  document.documentElement.lang = current;
  document.documentElement.dir = languages.find(({ code }) => code === current)!.dir;
}
apply();

export function setLang(lang: Lang) {
  current = lang;
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    // El idioma cambia igual; solo no se recuerda.
  }
  apply();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useLang() {
  return useSyncExternalStore(subscribe, () => current);
}
