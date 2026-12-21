# SMlich Soluciones IT — Web de presentación

Página web de presentación (one-page) de **SMlich Soluciones IT** (Tucumán, Argentina). Muestra de forma directa las capacidades, tecnologías y métricas reales aplicadas en producción.

## Stack

- **Vite 8** + **React 19**
- **Tailwind CSS 4** (`@tailwindcss/vite`)
- **Prerender SSR** en build (`src/entry-server.jsx` + `scripts/prerender.mjs`)
- **Fuentes WOFF2 locales** (`Bricolage Grotesque`, `Plus Jakarta Sans`, `JetBrains Mono`) con métricas de fallback
- **lucide-react** para iconografía
- **CSP estricta** definida en `public/_headers` (sin estilos ni scripts inline)

## Requisitos

- Node.js `>= 22.12` (recomendado `24.x`, definido en `.nvmrc` y `netlify.toml`).

## Comandos

```bash
# Instalar dependencias
npm install

# Desarrollo local (http://127.0.0.1:5173)
npm run dev

# Build de producción + prerender SEO en dist/
npm run build

# Verificar dist/index.html, JSON-LD, CSP y assets
npm run verify

# Previsualizar el build prerenderizado (http://127.0.0.1:4173)
npm run preview
```

*(En Windows PowerShell, usar `npm.cmd` si la ejecución de `npm.ps1` está restringida.)*

## Deploy en Netlify

El proyecto incluye `netlify.toml`:

- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **Node version:** `24`
- **Cabeceras de seguridad y cache:** `public/_headers`

## Pendiente cuando haya dominio propio

- Completar `SITE_URL` en `src/data/site.js`.
- Agregar etiqueta `<link rel="canonical">`, `og:url` y `og:image` con URLs absolutas en `index.html`.
- Generar `public/sitemap.xml` y referenciarlo desde `public/robots.txt`.
