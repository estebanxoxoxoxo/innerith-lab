import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import Logo from './Logo';
import LanguageMenu from './LanguageMenu';
import { useContent } from '../content';
import styles from './Header.module.css';

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');

// Barra fija. Sobre el hero (oscuro) es transparente y clara; al hacer scroll gana un
// fondo de vidrio, y al salir del hero pasa a papel con texto en tinta.
function useHeaderTone() {
  const { pathname } = useLocation();
  const [overHero, setOverHero] = useState(pathname === '/');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const hero = document.querySelector<HTMLElement>('[data-hero]');

    function update() {
      setScrolled(window.scrollY > 8);
      setOverHero(hero ? hero.getBoundingClientRect().bottom > 36 : false);
    }

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [pathname]);

  return { overHero, scrolled };
}

export default function Header() {
  const { overHero, scrolled } = useHeaderTone();
  const { nav, site, accessibility } = useContent();

  return (
    <header className={cx(styles.header, overHero && styles.overHero, scrolled && styles.scrolled)}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.brand}>
          <Logo />
          <span className={styles.brandName}>{site.name}</span>
        </Link>
        <div className={styles.menu}>
          <nav aria-label={accessibility.mainNav} className={styles.nav}>
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => cx(styles.link, isActive && styles.active)}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <LanguageMenu />
        </div>
      </div>
    </header>
  );
}
