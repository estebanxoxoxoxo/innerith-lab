# Innerith Lab — web

Sitio en React + Vite + TypeScript.

## Uso

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera dist/
```

## Dónde editar

- **Textos**: `src/content.ts` (hero, productos, pasos de la devtool, newsletter, páginas).
- **Publicaciones** de Pensamientos y Noticias: agregá entradas a `posts` en `src/content.ts`.
- **Color de acento**: `--accent` en `src/index.css`.

## Pendiente

- Conectar el formulario de newsletter (`src/components/Footer.tsx`) y el de contacto (`src/components/ContactForm.tsx`).
- Correo de contacto real y enlaces de "Explorar" de cada producto (`src/content.ts`).

## Publicar

Usa rutas reales (`/pensamientos`, `/noticias`, `/contacto`): en el hosting, redirigí todas las rutas a `index.html`
(en Netlify, un `_redirects` con `/* /index.html 200`; en Vercel funciona solo).
