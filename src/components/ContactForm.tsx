import { useId, type FormEvent } from 'react';
import Arrow from './Arrow';
import { useContent } from '../content';
import styles from './ContactForm.module.css';

// Ficha compacta: celdas separadas por líneas y la placa de oro que la cierra (el botón).
export default function ContactForm() {
  const id = useId();
  const { contact } = useContent();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // TODO: conectar con el envío real (endpoint propio, Formspree, Resend…).
  }

  return (
    <form className={styles.sheet} onSubmit={handleSubmit}>
      {/* Cada celda es un <label>: tocar cualquier parte de la celda enfoca su campo.
          El nombre del campo se ve como placeholder; el texto oculto es para lectores de pantalla. */}
      <label className={styles.cell}>
        <span className="sr-only">{contact.email}</span>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder={contact.email}
          className={styles.input}
        />
      </label>

      <label className={styles.cell}>
        <span className="sr-only">{contact.subject}</span>
        <input
          id={`${id}-asunto`}
          name="subject"
          type="text"
          required
          placeholder={contact.subject}
          className={styles.input}
        />
      </label>

      <label className={`${styles.cell} ${styles.wide}`}>
        <span className="sr-only">{contact.message}</span>
        <textarea
          id={`${id}-mensaje`}
          name="message"
          required
          rows={5}
          placeholder={contact.message}
          className={`${styles.input} ${styles.textarea}`}
        />
      </label>

      <button type="submit" className={`gold-action ${styles.submit} ${styles.wide}`}>
        <span>{contact.submit}</span>
        <Arrow />
      </button>
    </form>
  );
}
