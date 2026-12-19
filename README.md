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
- **Colores, tipografía y espacios**: variables al inicio de `src/index.css` (el dorado es `--accent`).
- **Campo animado del hero**: `src/components/SingularityField.tsx` (los parámetros están arriba del archivo).
- **Ilustraciones de producto**: `src/components/Motif.tsx`.

Las fuentes van incluidas en el sitio, sin pedidos a terceros: Plus Jakarta Sans para todo, Geist Mono para las etiquetas e Inter Tight (negrita) solo para el título del inicio.

## Pendiente

- Conectar el formulario de newsletter (`src/components/Footer.tsx`) y el de contacto (`src/components/ContactForm.tsx`).
- Correo de contacto real y enlaces de "Explorar" de cada producto (`src/content.ts`).

## Publicar

Usa rutas reales (`/pensamientos`, `/noticias`, `/contacto`): en el hosting, redirigí todas las rutas a `index.html`
(en Netlify, un `_redirects` con `/* /index.html 200`; en Vercel funciona solo).
