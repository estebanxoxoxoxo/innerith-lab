import { useId } from 'react';
import { Link } from 'react-router';
import Arrow from '../components/Arrow';
import Reveal from '../components/Reveal';
import { useContent } from '../content';
import styles from './ContactCta.module.css';

type Props = {
  /** `dark`: sobre tinta. `light`: sobre papel, para la que va pegada al pie (que ya es tinta). */
  tone?: 'dark' | 'light';
};

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');

// Ondas concéntricas que nacen debajo de la banda: el mismo campo del hero, visto de frente.
function Ripples() {
  const radii = Array.from({ length: 9 }, (_, i) => 150 + i * 118);

  return (
    <svg className={styles.ripples} viewBox="0 0 2400 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {radii.map((r) => (
        <circle key={r} cx="1200" cy="640" r={r} />
      ))}
    </svg>
  );
}

// Banda de contacto sin número: la pregunta y un botón que lleva a la página /contacto.
export default function ContactCta({ tone = 'dark' }: Props) {
  const titleId = useId();
  const { contact } = useContent();

  return (
    <section
      className={cx(styles.section, styles[tone], tone === 'dark' && 'ink-surface')}
      aria-labelledby={titleId}
    >
      <Ripples />
      <Reveal className={`container ${styles.inner}`}>
        <h2 id={titleId} className={styles.title}>
          {contact.question}
        </h2>
        <Link to="/contacto" className="gold-action">
          <span>{contact.button}</span>
          <Arrow />
        </Link>
      </Reveal>
    </section>
  );
}
