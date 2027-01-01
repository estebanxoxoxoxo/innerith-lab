# Innerith Lab — web

Sitio en React + Vite + TypeScript.

## Uso

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera dist/
```

## Dónde editar

- **Textos**: `src/texts.json`, cada frase en español, inglés y hebreo.
- **Publicaciones** de Artículos y Noticias: agregá entradas a `src/posts.json`, en los tres idiomas.
- **Colores, tipografía y espacios**: variables al inicio de `src/index.css` (el dorado es `--accent`).
- **Campo animado del hero**: `src/components/SingularityField.tsx` (los parámetros están arriba del archivo).
- **Ilustraciones de producto**: `src/components/Motif.tsx`.

Las fuentes van incluidas en el sitio, sin pedidos a terceros: Plus Jakarta Sans para todo, Geist Mono para las etiquetas e Inter Tight (negrita) solo para el título del inicio.

## Formularios

Contacto y newsletter mandan un mail a andres@innerith.com con `api/send.js`, una función de Vercel que usa Resend.
Necesita la variable de entorno `RESEND_API_KEY` en el proyecto de Vercel. Con `npm run dev` la función no corre.

## Pendiente

- Enlaces de "Explorar" de cada producto (`src/content.ts`).

## Publicar

Usa rutas reales (`/articulos`, `/noticias`, `/contacto`): en el hosting, redirigí todas las rutas a `index.html`
(en Netlify, un `_redirects` con `/* /index.html 200`; en Vercel funciona solo).
