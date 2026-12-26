import { useEffect, useRef, useState } from 'react';
import { useContent } from '../content';
import { languages, setLang, useLang } from '../i18n';
import styles from './LanguageMenu.module.css';

// El selector de idioma del menú: muestra el actual y despliega los tres, cada uno en su propio
// idioma. Se cierra al elegir, al tocar afuera, con Escape o al salir con el teclado.
export default function LanguageMenu() {
  const lang = useLang();
  const { accessibility } = useContent();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const current = languages.find(({ code }) => code === lang)!;

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    }

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className={styles.root}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        className={styles.button}
        aria-expanded={open}
        aria-label={`${accessibility.language}: ${current.name}`}
        onClick={() => setOpen(!open)}
      >
        {current.short}
        <svg className={styles.chevron} viewBox="0 0 10 6" aria-hidden="true">
          <path d="M1 1l4 4 4-4" />
        </svg>
      </button>

      {open && (
        <ul className={styles.list}>
          {languages.map(({ code, name }) => (
            <li key={code}>
              <button
                type="button"
                lang={code}
                className={styles.option}
                aria-current={code === lang ? 'true' : undefined}
                onClick={() => {
                  setLang(code);
                  setOpen(false);
                  button.current?.focus({ preventScroll: true });
                }}
              >
                {name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
