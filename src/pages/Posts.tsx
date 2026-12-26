import { Link } from 'react-router';
import Arrow from '../components/Arrow';
import PostDate from '../components/PostDate';
import { useContent } from '../content';
import { postPaths, usePosts, type PostKind } from '../posts';
import { useDocumentTitle } from '../useDocumentTitle';
import styles from './Page.module.css';

export default function Posts({ kind }: { kind: PostKind }) {
  const { pages } = useContent();
  const page = pages[kind];
  const posts = usePosts(kind);
  useDocumentTitle(page.title);

  return (
    <section className={`container ${styles.page} ${styles.withBack}`} aria-labelledby="pagina-titulo">
      <Link to="/" className={`text-link ${styles.back}`}>
        <Arrow direction="left" /> {pages.home}
      </Link>
      <div className={styles.header}>
        <h1 id="pagina-titulo" className={styles.heading}>
          {page.title}
        </h1>
        <p className={styles.text}>{page.description}</p>
      </div>

      {posts.length === 0 ? (
        <div className={styles.empty}>
          <p className={styles.summary}>{pages.empty}</p>
        </div>
      ) : (
        <ul className={styles.list}>
          {posts.map((post) => (
            <li key={post.slug} className={styles.item}>
              <PostDate date={post.date} className={styles.date} />
              <h2 className={styles.itemTitle}>
                <Link to={`${postPaths[kind]}/${post.slug}`} className={styles.itemLink}>
                  {post.title}
                </Link>
              </h2>
              <p className={styles.summary}>{post.summary}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
