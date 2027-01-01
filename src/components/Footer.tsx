import { useId } from 'react';
import { Link } from 'react-router';
import CopyButton from './CopyButton';
import Logo from './Logo';
import Honeypot from './Honeypot';
import { useSendForm } from './useSendForm';
import { useContent } from '../content';
import styles from './Footer.module.css';

function NewsletterForm() {
  const inputId = useId();
  const { newsletter } = useContent();

  const { handleSubmit, sending } = useSendForm('newsletter', newsletter.sent);

  return (
    <form className={styles.form} onSubmit={handleSubmit} aria-busy={sending}>
      <Honeypot />
      <label htmlFor={inputId} className={styles.label}>
        {newsletter.label}
      </label>
      <div className={styles.field}>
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
  const { nav, newsletter, site, accessibility } = useContent();
  const year = new Date().getFullYear();

  return (
    <footer id="contacto" className={`ink-surface ${styles.footer}`}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.top}>
          <div className={styles.intro}>
            <h2 className={styles.title}>{newsletter.title}</h2>
            <p className={styles.text}>{newsletter.text}</p>
          </div>
          <NewsletterForm />
        </div>

        <div className={styles.bottom}>
          <span className={styles.brand}>
            <Logo size={28} />
            <span className={styles.brandText}>
              {site.name}
              <span dir="ltr" className={styles.legal}>{site.legalName}</span>
            </span>
          </span>
          <nav aria-label={accessibility.footerNav} className={styles.nav}>
            {nav.map((item) => (
              <Link key={item.to} to={item.to} className={styles.navLink}>
                {item.label}
              </Link>
            ))}
            <span className={styles.email}>
              <a href={site.contact.href} className={styles.navLink}>
                {site.contact.label}
              </a>
              <CopyButton text={site.contact.label} label={accessibility.copyEmail} />
            </span>
          </nav>
          <span dir="ltr" className={styles.copy}>© {year} {site.name}</span>
        </div>
      </div>
    </footer>
  );
}
