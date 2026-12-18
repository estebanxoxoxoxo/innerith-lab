import Reveal from '../components/Reveal';
import SectionHeader from '../components/SectionHeader';
import { devtool } from '../content';
import styles from './Devtool.module.css';

// Regla graduada del panel de resultado: cien divisiones; la última, en oro.
function Scale() {
  return (
    <svg className={styles.scale} viewBox="0 0 100 14" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: 101 }, (_, i) => (
        <line
          key={i}
          x1={i}
          x2={i}
          y1="0"
          y2={i === 100 ? 14 : i % 10 === 0 ? 10 : 5}
          className={i === 100 ? styles.scaleEnd : undefined}
        />
      ))}
    </svg>
  );
}

export default function Devtool() {
  const { specs, result } = devtool;

  return (
    <section id="devtool" className={styles.section} aria-labelledby="devtool-titulo">
      <div className={`container ${styles.inner}`}>
        <SectionHeader id="devtool-titulo" title={devtool.title} label={devtool.label} />

        {/* Ficha técnica: cada especificación en una celda; el resultado cierra a todo el ancho. */}
        <Reveal>
          <dl className={styles.sheet}>
            {specs.map((spec, i) => (
              <div key={spec.key} className={styles.spec}>
                <dt className={styles.key}>
                  <span className={styles.keyName}>{spec.key}</span>
                  <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                </dt>
                <dd className={styles.value}>{spec.value}</dd>
              </div>
            ))}

            <div className={`ink-surface ${styles.result}`}>
              <Scale />
              <dt className={`${styles.key} ${styles.resultKey}`}>
                <span className={styles.keyName}>{result.key}</span>
              </dt>
              <dd className={styles.resultRow}>
                <span className={styles.big}>{result.value}</span>
                <span className={styles.resultCaption}>{result.caption}</span>
              </dd>
            </div>
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
