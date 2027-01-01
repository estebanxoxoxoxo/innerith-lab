import { useContent } from '../content';
import { useToast } from './Toast';
import styles from './CopyButton.module.css';

// Un ícono que copia un texto al portapapeles y lo confirma con un aviso.
export default function CopyButton({ text, label }: { text: string; label: string }) {
  const { site } = useContent();
  const [toast, show] = useToast();

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return; // el navegador no dio permiso: no se avisa algo que no pasó
    }
    show(site.copied);
  }

  return (
    <>
      <button type="button" className={styles.button} aria-label={label} title={label} onClick={copy}>
        <svg className={styles.icon} viewBox="0 0 16 16" aria-hidden="true">
          <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
          <path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4V9A1.5 1.5 0 0 0 4 10.5H5.5" />
        </svg>
      </button>
      {toast}
    </>
  );
}
