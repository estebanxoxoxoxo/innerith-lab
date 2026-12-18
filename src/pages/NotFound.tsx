import { Link } from 'react-router';
import Arrow from '../components/Arrow';
import { useDocumentTitle } from '../useDocumentTitle';
import styles from './Page.module.css';

export default function NotFound() {
  useDocumentTitle('Página no encontrada');

  return (
    <section className={`container ${styles.page}`} aria-labelledby="pagina-titulo">
      <div className={styles.header}>
        <p className="mono-label">404</p>
        <h1 id="pagina-titulo" className={styles.title}>
          Esta página no existe.
        </h1>
      </div>
      <Link to="/" className={`text-link ${styles.back}`}>
        Volver al inicio <Arrow />
      </Link>
    </section>
  );
}
