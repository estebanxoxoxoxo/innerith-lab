import Reveal from './Reveal';
import styles from './SectionHeader.module.css';

type Props = { id: string; title: string; label: string };

// Encabezado de sección: el título y, debajo, la etiqueta «[0N] Nombre» seguida de una
// línea fina que abre el contenido. El número entre corchetes va en dorado.
export default function SectionHeader({ id, title, label }: Props) {
  const match = /^(\[\d+\])\s*(.*)$/.exec(label);

  return (
    <Reveal className={styles.header}>
      <h2 id={id} className={styles.title}>
        {title}
      </h2>
      <p className={styles.meta}>
        <span className={`mono-label ${styles.label}`}>
          {match ? (
            <>
              <span className={styles.number}>{match[1]}</span> {match[2]}
            </>
          ) : (
            label
          )}
        </span>
        <span className={styles.rule} aria-hidden="true" />
      </p>
    </Reveal>
  );
}
