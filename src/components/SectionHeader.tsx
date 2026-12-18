import styles from './SectionHeader.module.css';

type Props = { id: string; title: string; label: string };

export default function SectionHeader({ id, title, label }: Props) {
  return (
    <div className={styles.header}>
      <h2 id={id} className={styles.title}>
        {title}
      </h2>
      <p className={`mono-label ${styles.label}`}>{label}</p>
    </div>
  );
}
