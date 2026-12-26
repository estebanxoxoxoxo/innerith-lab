import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useContent } from '../content';
import styles from './CopyButton.module.css';

// Un ícono que copia un texto al portapapeles y lo confirma con un aviso que sube desde abajo a la
// derecha. El aviso se va solo: su animación marca cuánto dura.
export default function CopyButton({ text, label }: { text: string; label: string }) {
  const { site } = useContent();
  // Cuenta las copias: con otra clave el aviso empieza de nuevo si se vuelve a tocar. 0 = sin aviso.
  const [copies, setCopies] = useState(0);
  const [visible, setVisible] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return; // el navegador no dio permiso: no se avisa algo que no pasó
    }
    setCopies((count) => count + 1);
    setVisible(true);
  }

  return (
    <>
      <button type="button" className={styles.button} aria-label={label} title={label} onClick={copy}>
        <svg className={styles.icon} viewBox="0 0 16 16" aria-hidden="true">
          <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
          <path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4V9A1.5 1.5 0 0 0 4 10.5H5.5" />
        </svg>
      </button>
      {createPortal(
        <div role="status" className={styles.corner}>
          {visible && (
            <div key={copies} className={styles.toast} onAnimationEnd={() => setVisible(false)}>
              <svg className={styles.check} viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8.5L6.5 12L13 4.5" />
              </svg>
              {site.copied}
            </div>
          )}
        </div>,
        document.body,
      )}
    </>
  );
}
