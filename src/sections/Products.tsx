import Motif from '../components/Motif';
import SectionHeader from '../components/SectionHeader';
import { products } from '../content';
import styles from './Products.module.css';

export default function Products() {
  return (
    <section id="productos" className={styles.section} aria-labelledby="productos-titulo">
      <div className={`container ${styles.inner}`}>
        <SectionHeader id="productos-titulo" title={products.title} label={products.label} />

        <div className={styles.grid}>
          {products.items.map((product) => (
            <article key={product.id} className={styles.card}>
              <div className={styles.media}>
                <Motif kind={product.motif} />
              </div>
              <p className={styles.eyebrow}>
                {product.number} — {product.eyebrow}
              </p>
              <h3 className={styles.name}>{product.title}</h3>
              <div className={styles.description}>
                {product.description.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <div className={styles.meta}>
                <span className={styles.status}>{product.status}</span>
                <a href={product.href} className={styles.more}>
                  Explorar<span className="sr-only"> {product.title}</span>
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
