import { localize, useLang, type Localized, type Phrase } from './i18n';
import data from './posts.json';

// Las publicaciones de Artículos y Noticias. Por ahora salen de posts.json; cuando haya base de
// datos, se cambia solo este archivo: las páginas usan usePosts y usePost y no saben de dónde vienen.

export type PostKind = 'articles' | 'news';

export type Post = {
  kind: PostKind;
  slug: string; // la dirección: /noticias/<slug>
  date: string; // AAAA-MM-DD
  title: Phrase;
  summary: Phrase;
  body: Phrase[]; // un párrafo por elemento; lo que va entre **asteriscos**, en negrita
};

export type LocalPost = Localized<Post>;

export const postPaths: Record<PostKind, string> = {
  articles: '/articulos',
  news: '/noticias',
};

// De la más nueva a la más vieja, sin importar el orden del archivo.
// `satisfies` hace que no compile si a una publicación le falta un dato o un idioma.
const posts = [...(data satisfies (Omit<Post, 'kind'> & { kind: string })[] as Post[])].sort((a, b) =>
  b.date.localeCompare(a.date),
);

export function usePosts(kind: PostKind): LocalPost[] {
  const lang = useLang();
  return posts.filter((post) => post.kind === kind).map((post) => localize(post, lang));
}

export function usePost(kind: PostKind, slug?: string): LocalPost | undefined {
  return usePosts(kind).find((post) => post.slug === slug);
}
