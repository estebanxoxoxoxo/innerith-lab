import { Link } from 'react-router';
import Arrow from '../components/Arrow';
import { useContent } from '../content';
import { useDocumentTitle } from '../useDocumentTitle';
import styles from './Page.module.css';

export default function NotFound() {
  const { pages } = useContent();
  useDocumentTitle(pages.notFound);

  return (
    <section className={`container ${styles.page}`} aria-labelledby="pagina-titulo">
      <div className={styles.header}>
        <p className="mono-label">404</p>
        <h1 id="pagina-titulo" className={styles.title}>
          {pages.notFoundTitle}
        </h1>
      </div>
      <Link to="/" className={`text-link ${styles.back}`}>
        {pages.home} <Arrow />
      </Link>
    </section>
  );
}
