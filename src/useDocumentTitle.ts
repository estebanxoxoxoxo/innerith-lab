import { useEffect } from 'react';
import { useContent } from './content';

// El título de la pestaña y la descripción para buscadores, en el idioma elegido.
export function useDocumentTitle(title?: string) {
  const { site } = useContent();

  useEffect(() => {
    document.title = title ? `${title} · ${site.name}` : site.name;
    document.querySelector('meta[name="description"]')?.setAttribute('content', `${site.tagline}.`);
  }, [title, site]);
}
