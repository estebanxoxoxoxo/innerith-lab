import { Link } from 'react-router';
import Arrow from '../components/Arrow';
import { pages } from '../content';
import { useDocumentTitle } from '../useDocumentTitle';
import styles from './Page.module.css';

const dateFormat = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric' });

export default function Posts({ kind }: { kind: keyof typeof pages }) {
  const page = pages[kind];
  useDocumentTitle(page.title);

  return (
    <section className={`container ${styles.page}`} aria-labelledby="pagina-titulo">
      <div className={styles.header}>
        <p className="mono-label">{page.label}</p>
        <h1 id="pagina-titulo" className={styles.title}>
          {page.title}
        </h1>
        <p className={styles.lead}>{page.description}</p>
      </div>

      {page.posts.length === 0 ? (
        <div className={styles.empty}>
          <p>Todavía no hay publicaciones.</p>
          <Link to="/" className={`text-link ${styles.back}`}>
            Volver al inicio <Arrow />
          </Link>
        </div>
      ) : (
        <ul className={styles.list}>
          {page.posts.map((post) => (
            <li key={post.slug} className={styles.item}>
              <time dateTime={post.date} className={styles.date}>
                {dateFormat.format(new Date(`${post.date}T12:00:00`))}
              </time>
              <h2 className={styles.itemTitle}>{post.title}</h2>
              <p className={styles.summary}>{post.summary}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
