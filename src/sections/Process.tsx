import Reveal from '../components/Reveal';
import SectionHeader from '../components/SectionHeader';
import { useContent } from '../content';
import styles from './Process.module.css';

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');

export default function Process() {
  const { process } = useContent();

  return (
    <section id="proceso" className={styles.section} aria-labelledby="proceso-titulo">
      <div className={`container ${styles.inner}`}>
        <SectionHeader id="proceso-titulo" title={process.title} />

        <ol className={styles.index} aria-label={process.label}>
          {process.steps.map((step) => (
            <Reveal
              as="li"
              key={step.number}
              className={cx(styles.row, step.highlight && styles.ink, step.gold && styles.gold)}
            >
              <span className={styles.number} aria-hidden="true">
                {step.number}
              </span>
              <div className={styles.body}>
                <h3 className={styles.title}>
                  <span className="sr-only">{process.step} {step.number}: </span>
                  {step.title}
                  {step.accent && (
                    <>
                      {' '}
                      <span className={styles.accent}>{step.accent}</span>
                    </>
                  )}
                </h3>
                <p className={styles.caption}>{step.caption}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
