import Reveal from '../components/Reveal';
import SectionHeader from '../components/SectionHeader';
import { devtool } from '../content';
import styles from './Devtool.module.css';

export default function Devtool() {
  const { specs, result } = devtool;

  return (
    <section id="devtool" className={styles.section} aria-labelledby="devtool-titulo">
      <div className={`container ${styles.inner}`}>
        <SectionHeader id="devtool-titulo" title={devtool.title} label={devtool.label} />

        {/* Ficha técnica: cada especificación en una celda, numerada como los pasos de
            «Nuestro proceso»; el resultado cierra a todo el ancho. */}
        <Reveal>
          <dl className={styles.sheet}>
            {specs.map((spec, i) => (
              <div key={spec.key} className={styles.spec}>
                <dt className={styles.key}>
                  <span className={styles.number} aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className={styles.keyName}>{spec.key}</span>
                </dt>
                <dd className={styles.value}>{spec.value}</dd>
              </div>
            ))}

            <div className={`ink-surface ${styles.result}`}>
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
