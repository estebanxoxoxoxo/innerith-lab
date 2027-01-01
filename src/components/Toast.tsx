import { useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import styles from './Toast.module.css';

// Un aviso que sube desde abajo a la derecha y se va solo: su animación marca cuánto dura.
// Hay uno para todo el sitio, así sigue en pantalla aunque se cambie de página.
let toast = { key: 0, message: '', error: false };
const listeners = new Set<() => void>();

function set(next: typeof toast) {
  toast = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function showToast(message: string, error = false) {
  // Con otra clave el aviso empieza de nuevo si se vuelve a mostrar.
  set({ key: toast.key + 1, message, error });
}

/** Donde aparece el aviso: va una sola vez, en Layout. */
export default function Toast() {
  const { key, message, error } = useSyncExternalStore(subscribe, () => toast);

  return createPortal(
    <div role="status" className={styles.corner}>
      {message && (
        <div
          key={key}
          className={`${styles.toast} ${error ? styles.error : ''}`}
          onAnimationEnd={() => set({ ...toast, message: '' })}
        >
          <svg className={styles.check} viewBox="0 0 16 16" aria-hidden="true">
            <path d={error ? 'M8 3V9.2M8 11.6V13.4' : 'M3 8.5L6.5 12L13 4.5'} />
          </svg>
          {message}
        </div>
      )}
    </div>,
    document.body,
  );
}
