import { Link } from 'react-router';
import Arrow from '../components/Arrow';
import { useContent } from '../content';
import { useLang } from '../i18n';
import { useDocumentTitle } from '../useDocumentTitle';
import styles from './Page.module.css';

export default function Posts({ kind }: { kind: 'thoughts' | 'news' }) {
  const { pages } = useContent();
  const page = pages[kind];
  const dateFormat = new Intl.DateTimeFormat(useLang(), { day: 'numeric', month: 'long', year: 'numeric' });
  useDocumentTitle(page.title);

  return (
    <section className={`container ${styles.page}`} aria-labelledby="pagina-titulo">
      <div className={styles.header}>
        <p className="mono-label">{page.title}</p>
        <h1 id="pagina-titulo" className={styles.title}>
          {page.title}
        </h1>
        <p className={styles.lead}>{page.description}</p>
      </div>

      {page.posts.length === 0 ? (
        <div className={styles.empty}>
          <p>{pages.empty}</p>
          <Link to="/" className={`text-link ${styles.back}`}>
            {pages.home} <Arrow />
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
