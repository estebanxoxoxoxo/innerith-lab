import { useLocation, useNavigate } from 'react-router';
import Arrow from '../components/Arrow';
import ContactForm from '../components/ContactForm';
import { useContent } from '../content';
import { useDocumentTitle } from '../useDocumentTitle';
import styles from './Contact.module.css';

export default function Contact() {
  const { contact } = useContent();
  useDocumentTitle(contact.title);
  const navigate = useNavigate();
  const location = useLocation();

  // Vuelve a donde estaba la persona (misma posición de la página).
  // Si entró directo a /contacto, no hay «atrás»: va al inicio.
  function goBack() {
    if (location.key !== 'default') navigate(-1);
    else navigate('/');
  }

  return (
    <section className={`container ${styles.page}`} aria-labelledby="contacto-titulo">
      <button type="button" className={styles.back} onClick={goBack}>
        <Arrow direction="left" />
        {contact.back}
      </button>

      <div className={styles.layout}>
        <div className={styles.header}>
          <h1 id="contacto-titulo" className={styles.title}>
            {contact.title}
          </h1>
          <p className={styles.lead}>{contact.question}</p>
        </div>
        <div className={styles.form}>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
