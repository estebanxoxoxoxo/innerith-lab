import { useState } from 'react';
import { createPortal } from 'react-dom';
import styles from './Toast.module.css';

// Un aviso que sube desde abajo a la derecha y se va solo: su animación marca cuánto dura.
// Devuelve el aviso, para ponerlo en la página, y la función que lo muestra.
export function useToast() {
  // Con otra clave el aviso empieza de nuevo si se vuelve a mostrar.
  const [toast, setToast] = useState({ key: 0, message: '', error: false });

  function show(message: string, error = false) {
    setToast(({ key }) => ({ key: key + 1, message, error }));
  }

  const node = createPortal(
    <div role="status" className={styles.corner}>
      {toast.message && (
        <div
          key={toast.key}
          className={`${styles.toast} ${toast.error ? styles.error : ''}`}
          onAnimationEnd={() => setToast((last) => ({ ...last, message: '' }))}
        >
          <svg className={styles.check} viewBox="0 0 16 16" aria-hidden="true">
            <path d={toast.error ? 'M8 3V9.2M8 11.6V13.4' : 'M3 8.5L6.5 12L13 4.5'} />
          </svg>
          {toast.message}
        </div>
      )}
    </div>,
    document.body,
  );

  return [node, show] as const;
}
