import Reveal from './Reveal';
import styles from './SectionHeader.module.css';

type Props = { id: string; title: string };

// Encabezado de sección: solo el título.
export default function SectionHeader({ id, title }: Props) {
  return (
    <Reveal>
      <h2 id={id} className={styles.title}>
        {title}
      </h2>
    </Reveal>
  );
}
