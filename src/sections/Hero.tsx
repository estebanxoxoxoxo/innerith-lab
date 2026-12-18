import { site } from '../content';
import styles from './Hero.module.css';

export default function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="inicio-titulo">
      <div className={`container ${styles.inner}`}>
        <h1 id="inicio-titulo" className={styles.title}>
          {site.name}
        </h1>
        <p className={styles.tagline}>{site.tagline}</p>
      </div>
    </section>
  );
}
