import Arrow from '../components/Arrow';
import Motif from '../components/Motif';
import Reveal from '../components/Reveal';
import SectionHeader from '../components/SectionHeader';
import { useContent } from '../content';
import styles from './Products.module.css';

export default function Products() {
  const { products } = useContent();

  return (
    <section id="productos" className={styles.section} aria-labelledby="productos-titulo">
      <div className={`container ${styles.inner}`}>
        <SectionHeader id="productos-titulo" title={products.title} />

        <div className={styles.grid}>
          {products.items.map((product, i) => (
            <Reveal as="article" key={product.id} className={styles.card} delay={i * 110}>
              <div className={styles.top}>
                <p className={`mono-label ${styles.eyebrow}`}>
                  <span className={styles.number}>{product.number}</span> — {product.name}
                </p>
                <span className={styles.status}>{product.status}</span>
              </div>
              <div className={styles.plate}>
                <Motif kind={product.motif} />
              </div>
              <h3 className={styles.name}>{product.title}</h3>
              <div className={styles.description}>
                {product.description.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <a href={product.href} className={styles.more}>
                <span>
                  {products.explore}
                  <span className="sr-only"> {product.title}</span>
                </span>
                <Arrow />
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
