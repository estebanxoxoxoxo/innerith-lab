import { useId } from 'react';
import { Link } from 'react-router';
import Arrow from '../components/Arrow';
import { contact } from '../content';
import styles from './ContactCta.module.css';

type Props = {
  /** `dark`: sobre negro. `light`: sobre blanco, para la que va pegada al pie (que ya es negro). */
  tone?: 'dark' | 'light';
};

// Banda de contacto sin número: la pregunta y un botón que lleva a la página /contacto.
export default function ContactCta({ tone = 'dark' }: Props) {
  const titleId = useId();

  return (
    <section className={`${styles.section} ${styles[tone]}`} aria-labelledby={titleId}>
      <div className={`container ${styles.inner}`}>
        <h2 id={titleId} className={styles.title}>
          {contact.question}
        </h2>
        <Link to="/contacto" className={`gold-action ${styles.button}`}>
          <span>{contact.button}</span>
          <Arrow />
        </Link>
      </div>
    </section>
  );
}
