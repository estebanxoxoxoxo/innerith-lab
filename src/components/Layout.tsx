import { Outlet, ScrollRestoration } from 'react-router';
import Header from './Header';
import Footer from './Footer';
import Toast from './Toast';
import { useContent } from '../content';
import styles from './Layout.module.css';

export default function Layout() {
  const { accessibility } = useContent();

  return (
    <div className={styles.shell}>
      <a href="#contenido" className="skip-link">
        {accessibility.skip}
      </a>
      <Header />
      <main id="contenido" className={styles.main}>
        <Outlet />
      </main>
      <Footer />
      <Toast />
      {/* Cada carga directa de una URL comparte la clave «default»: se le suma la ruta
          para no heredar el scroll de otra página abierta antes en la misma pestaña. */}
      <ScrollRestoration
        getKey={(location) => (location.key === 'default' ? `default:${location.pathname}` : location.key)}
      />
    </div>
  );
}
