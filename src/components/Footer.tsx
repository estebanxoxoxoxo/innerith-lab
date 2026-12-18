import { useId, type FormEvent } from 'react';
import { Link } from 'react-router';
import { nav, newsletter, site } from '../content';
import styles from './Footer.module.css';

function NewsletterForm() {
  const inputId = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // TODO: conectar con el proveedor de newsletter (formulario de Mailchimp, Buttondown, endpoint propio…).
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label htmlFor={inputId} className={styles.label}>
        {newsletter.label}
      </label>
      <div className={styles.row}>
        <input
          id={inputId}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder={newsletter.placeholder}
          className={styles.input}
        />
        <button type="submit" className={styles.button}>
          {newsletter.button}
        </button>
      </div>
    </form>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer id="contacto" className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.top}>
          <div className={styles.intro}>
            <h2 className={styles.title}>{newsletter.title}</h2>
            <p className={styles.text}>{newsletter.text}</p>
          </div>
          <NewsletterForm />
        </div>

        <div className={styles.bottom}>
          <span className={styles.brand}>{site.name}</span>
          <nav aria-label="Pie" className={styles.nav}>
            {nav.map((item) => (
              <Link key={item.to} to={item.to} className={styles.navLink}>
                {item.label}
              </Link>
            ))}
            <a href={site.contact.href} className={styles.navLink}>
              {site.contact.label}
            </a>
          </nav>
          <span className={styles.copy}>© {year} Innerith Lab</span>
        </div>
      </div>
    </footer>
  );
}
