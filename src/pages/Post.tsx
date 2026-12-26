import { Link, useParams } from 'react-router';
import Arrow from '../components/Arrow';
import PostDate from '../components/PostDate';
import RichText from '../components/RichText';
import { useContent } from '../content';
import { postPaths, usePost, type LocalPost, type PostKind } from '../posts';
import { useDocumentTitle } from '../useDocumentTitle';
import NotFound from './NotFound';
import styles from './Page.module.css';

export default function Post({ kind }: { kind: PostKind }) {
  const post = usePost(kind, useParams().slug);
  return post ? <Article post={post} /> : <NotFound />;
}

function Article({ post }: { post: LocalPost }) {
  const { pages } = useContent();
  useDocumentTitle(post.title);

  return (
    <article className={`container ${styles.page} ${styles.withBack}`} aria-labelledby="pagina-titulo">
      <Link to={postPaths[post.kind]} className={`text-link ${styles.back}`}>
        <Arrow direction="left" /> {pages[post.kind].title}
      </Link>
      <div className={styles.header}>
        <PostDate date={post.date} className={styles.date} />
        <h1 id="pagina-titulo" className={styles.heading}>
          {post.title}
        </h1>
        <div className={styles.text}>
          <p>{post.summary}</p>
        </div>
      </div>
      <div className={`${styles.text} ${styles.body}`}>
        {post.body.map((paragraph) => (
          <p key={paragraph}>
            <RichText text={paragraph} />
          </p>
        ))}
      </div>
    </article>
  );
}
