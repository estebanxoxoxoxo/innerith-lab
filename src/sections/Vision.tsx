import Reveal from '../components/Reveal';
import SectionHeader from '../components/SectionHeader';
import { vision } from '../content';
import styles from './Vision.module.css';

export default function Vision() {
  return (
    <section id="vision" className={styles.section} aria-labelledby="vision-titulo">
      <div className={`container ${styles.inner}`}>
        <SectionHeader id="vision-titulo" title={vision.title} label={vision.label} />
        <Reveal className={styles.text}>
          {vision.text.map((paragraph) => (
            <p key={paragraph}>
              {paragraph.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}
            </p>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
