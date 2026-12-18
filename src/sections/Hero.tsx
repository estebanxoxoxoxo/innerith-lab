import SingularityField from '../components/SingularityField';
import { site } from '../content';
import styles from './Hero.module.css';

export default function Hero() {
  return (
    <section className={styles.hero} data-hero aria-labelledby="inicio-titulo">
      <SingularityField className={styles.field} />
      <div className={`container ${styles.inner}`}>
        <h1 id="inicio-titulo" className={styles.title}>
          {site.name}
        </h1>
        <p className={styles.tagline}>{site.tagline}</p>
      </div>
    </section>
  );
}
