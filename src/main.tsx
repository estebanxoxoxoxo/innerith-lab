import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
// Fuente del sitio (títulos de sección, textos, menú) y monoespaciada de las etiquetas.
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/geist-mono';
// Fuente del título del inicio: solo el peso que se usa.
import '@fontsource/inter-tight/700.css';
// Fuente de los títulos de sección (prueba): serif gruesa del género de Elephant.
import '@fontsource/abril-fatface/400.css';
// Las mismas dos familias en hebreo: el navegador solo las baja si hay texto en ese idioma.
import '@fontsource-variable/heebo';
import '@fontsource/frank-ruhl-libre/hebrew-900.css';
// Los estilos base van antes que los componentes: así cada módulo puede ajustarlos.
import './index.css';
import { router } from './router';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
