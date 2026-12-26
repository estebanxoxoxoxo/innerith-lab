import { languages, localize, useLang, type Lang } from './i18n';
import texts from './texts.json';

// Los textos están todos en texts.json, cada frase en español, inglés y hebreo. Acá solo va lo que
// no es texto: enlaces, números, orden y variantes. Las publicaciones están aparte, en posts.json.

export type Motif = 'network' | 'compiler' | 'lesson';

export type Step = {
  number: string;
  title: string;
  accent?: string;
  caption: string;
  highlight?: boolean;
  gold?: boolean;
};

function build(lang: Lang) {
  const t = localize(texts, lang);

  return {
    site: {
      ...t.site,
      contact: { label: t.site.contact, href: `mailto:${t.site.contact}` },
    },
    nav: [
      { to: '/articulos', label: t.nav.articles },
      { to: '/noticias', label: t.nav.news },
    ],
    products: {
      ...t.products,
      items: [
        { id: 'bonded', number: '01', href: '#', motif: 'network' as Motif, ...t.products.bonded },
        { id: 'innerith', number: '02', href: '#', motif: 'compiler' as Motif, ...t.products.innerith },
        { id: 'plataforma-educativa', number: '03', href: '#', motif: 'lesson' as Motif, ...t.products.smarty },
      ],
    },
    // El último párrafo es el cierre y se muestra destacado. Lo que va entre **asteriscos**, en negrita.
    vision: t.vision,
    process: {
      ...t.process,
      steps: [
        { number: '01', ...t.process.vision },
        { number: '02', ...t.process.ideas },
        { number: '03', ...t.process.pocs },
        { number: '04', ...t.process.understanding },
        { number: '05', highlight: true, ...t.process.specification },
        { number: '06', gold: true, ...t.process.construction },
      ] as Step[],
    },
    contact: t.contact,
    newsletter: t.newsletter,
    pages: t.pages,
    accessibility: t.accessibility,
  };
}

const content = Object.fromEntries(languages.map(({ code }) => [code, build(code)])) as Record<
  Lang,
  ReturnType<typeof build>
>;

/** Los textos y datos del sitio en el idioma elegido. */
export function useContent() {
  return content[useLang()];
}
