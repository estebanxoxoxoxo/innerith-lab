import { useRef } from 'react';
import Beam from '../components/Beam';
import SingularityField from '../components/SingularityField';
import { useContent } from '../content';
import styles from './Hero.module.css';

export default function Hero() {
  const { site } = useContent();
  // El campo mide este bloque para saber cuánto espacio libre queda debajo del subtítulo.
  const textRef = useRef<HTMLDivElement>(null);

  return (
    <section className={styles.hero} data-hero aria-labelledby="inicio-titulo">
      <SingularityField className={styles.field} clearRef={textRef} />
      <Beam className={styles.field} clearRef={textRef} />
      <div ref={textRef} className={`container ${styles.inner}`}>
        <h1 dir="ltr" id="inicio-titulo" className={styles.title}>
          {site.name}
        </h1>
        <p className={styles.tagline}>{site.tagline}</p>
      </div>
    </section>
  );
}
