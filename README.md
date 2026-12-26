# SMlich Soluciones IT — Web de presentación

Página web de presentación (one-page, **mobile-first**) de **SMlich Soluciones IT** (Tucumán, Argentina). Muestra capacidades técnicas, soluciones concretas con ejemplos y utilidad de negocio, proceso de trabajo, stack verificado, caso real en producción, preguntas frecuentes y asistente guiado para consultas por WhatsApp.

## Stack y características

- **Vite 8** + **React 19**
- **Tailwind CSS 4** (`@tailwindcss/vite`)
- **Prerender SSR** en build (`src/entry-server.jsx` + `scripts/prerender.mjs`)
- **Contador de visitas real** (`GET` / `POST /api/visits` en Netlify Functions + `@netlify/blobs`, deduplicación de sesión de 30 min, rate-limit por IP y registro diario)
- **Soluciones para clientes (`#soluciones`):** 10 soluciones filtrables con *Ejemplo concreto*, *Para qué sirve al negocio* y *Qué información útil aporta*
- **Proceso (`#proceso`) y FAQ (`#faq`):** 4 etapas de trabajo y 5 preguntas frecuentes con `<details>` nativo y JSON-LD `FAQPage`
- **Asistente guiado de WhatsApp (`#contacto`):** armado opcional de mensaje `wa.me` según tipo de solución y objetivo
- **Carruseles nativos accesibles** (`src/components/Carousel.jsx`) basados en CSS Scroll Snap, `overscroll-behavior-x: contain`, botones previos/siguientes con redirección de foco, indicadores diferenciados por forma (`aria-current`) y anuncios `aria-live`
- **Imágenes optimizadas en WebP + OG dedicada (`1200×630`) + íconos PWA (`site.webmanifest`, `apple-touch-icon.png`)**
- **Navegación móvil de acceso rápido** con enlaces táctiles (`>= 40–44 px`)
- **Fuentes WOFF2 locales** (`Bricolage Grotesque`, `Plus Jakarta Sans`, `JetBrains Mono`) con métricas de fallback
- **SEO y descubrimiento:** JSON-LD (`ProfessionalService` + `FAQPage`), `sitemap.xml`, `robots.txt`, `llms.txt` y `404.html` propia
- **CSP estricta** definida en `public/_headers` (sin estilos ni scripts inline)
- **CI en GitHub Actions** (`.github/workflows/ci.yml`): tests, build, `verify`, `verify:qa` y `npm audit --omit=dev`

## Requisitos

- Node.js `>= 22.12` (recomendado `24.x`, definido en `.nvmrc` y `netlify.toml`).

## Comandos

```bash
# Instalar dependencias
npm install

# Desarrollo local (http://127.0.0.1:5173) con /api/visits local
npm run dev

# Tests unitarios (contador de visitas y asistente WhatsApp)
npm test

# Build de producción + prerender SEO en dist/
npm run build

# Verificar dist/index.html, JSON-LD, OG, carruseles, imágenes WebP, PWA, llms.txt y CSP
npm run verify

# QA automatizado en Chrome headless (320, 390, 1280, 1440 px + 404.html bajo CSP estricta)
npm run verify:qa

# Previsualizar el build prerenderizado (http://127.0.0.1:4173)
npm run preview
```

*(En Windows PowerShell, usar `npm.cmd` si la ejecución de `npm.ps1` está restringida.)*

## Deploy de prueba en Netlify

- **URL de prueba:** https://smlich-soluciones.netlify.app
- **Panel en Netlify:** https://app.netlify.com/projects/smlich-soluciones
- **Build command:** `npm run build` (`netlify.toml`)
- **Publish directory:** `dist`
- **Functions directory:** `netlify/functions`
- **Node version:** `24`
- **Cabeceras de seguridad, cache y `noindex` temporal:** `public/_headers`

## Checklist de lanzamiento en `smlich.com.ar`

1. En **Netlify → Domain management**, agregar `smlich.com.ar` (y `www.smlich.com.ar` redirigiendo al dominio apex) como dominio personalizado.
2. En el registrador **NIC Argentina / DNS**, apuntar según las instrucciones de Netlify (delegar a Netlify DNS o cargar registro A/ALIAS + CNAME `www`).
3. Esperar la emisión del certificado HTTPS de Let's Encrypt.
4. Quitar la línea `X-Robots-Tag: noindex, nofollow` (y su comentario temporal) de `public/_headers`.
5. Actualizar `og:image` y `twitter:image` en `index.html` a `https://smlich.com.ar/images/og/smlich-og.png` y agregar en `netlify.toml` el redirect `301` desde `https://smlich-soluciones.netlify.app/*` hacia `https://smlich.com.ar/:splat`.
6. Hacer rebuild/redeploy y enviar `https://smlich.com.ar/sitemap.xml` en **Google Search Console**.
