import SectionHeader from '../components/SectionHeader';
import { devtool } from '../content';
import styles from './Devtool.module.css';

export default function Devtool() {
  const { specs, result } = devtool;

  return (
    <section id="devtool" className={styles.section} aria-labelledby="devtool-titulo">
      <div className={`container ${styles.inner}`}>
        <SectionHeader id="devtool-titulo" title={devtool.title} label={devtool.label} />

        {/* Ficha técnica: cada especificación en una celda; el resultado cierra a todo el ancho. */}
        <dl className={styles.sheet}>
          {specs.map((spec, i) => (
            <div key={spec.key} className={styles.spec}>
              <dt className={styles.key}>
                <span>{spec.key}</span>
                <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              </dt>
              <dd className={styles.value}>{spec.value}</dd>
            </div>
          ))}

          <div className={`${styles.spec} ${styles.result}`}>
            <dt className={styles.key}>
              <span>{result.key}</span>
            </dt>
            <dd className={styles.resultRow}>
              <span className={styles.big}>{result.value}</span>
              <span className={styles.resultCaption}>{result.caption}</span>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
