# SMlich Soluciones IT — Web de presentación

Página web de presentación (one-page, **mobile-first**) de **SMlich Soluciones IT** (Tucumán, Argentina). Muestra capacidades técnicas, stack verificado y un caso real en producción con capturas interactivas.

## Stack y características

- **Vite 8** + **React 19**
- **Tailwind CSS 4** (`@tailwindcss/vite`)
- **Prerender SSR** en build (`src/entry-server.jsx` + `scripts/prerender.mjs`)
- **Carruseles nativos accesibles** (`src/components/Carousel.jsx`) basados en CSS Scroll Snap, `overscroll-behavior-x: contain`, botones previos/siguientes con redirección de foco, indicadores diferenciados por forma (`aria-current`) y anuncios `aria-live`
- **Imágenes optimizadas en WebP** (arte futurista unificado + capturas reales de escritorio y móvil de Carnívoras Tucumán), con `fetchpriority="high"` en LCP y `loading="lazy"` fuera del primer pantallazo
- **Navegación móvil de acceso rápido** con enlaces táctiles (`>= 40–44 px`)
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

# Verificar dist/index.html, carruseles, imágenes WebP, canonical, JSON-LD y CSP
npm run verify

# Previsualizar el build prerenderizado (http://127.0.0.1:4173)
npm run preview
```

*(En Windows PowerShell, usar `npm.cmd` si la ejecución de `npm.ps1` está restringida.)*

## Deploy de prueba en Netlify

- **URL de prueba:** https://smlich-soluciones.netlify.app
- **Panel en Netlify:** https://app.netlify.com/projects/smlich-soluciones
- **Build command:** `npm run build` (`netlify.toml`)
- **Publish directory:** `dist`
- **Node version:** `24`
- **Cabeceras de seguridad, cache y `noindex` temporal:** `public/_headers`

## Subida a GitHub

El repositorio local usa la rama `main` con remoto `origin` apuntando a `https://github.com/Smlich/smlich-soluciones.git`. Si el repositorio aún no existe en GitHub, crealo vacío (sin README) y ejecutá:

```bash
git push -u origin main
```

## Checklist de lanzamiento en `smlich.com.ar`

1. En **Netlify → Domain management**, agregar `smlich.com.ar` (y `www.smlich.com.ar` redirigiendo al dominio apex) como dominio personalizado.
2. En el registrador **NIC Argentina / DNS**, apuntar según las instrucciones de Netlify (delegar a Netlify DNS o cargar registro A/ALIAS + CNAME `www`).
3. Esperar la emisión del certificado HTTPS de Let's Encrypt.
4. Quitar la línea `X-Robots-Tag: noindex, nofollow` (y su comentario temporal) de `public/_headers`, hacer rebuild y redeploy.
5. Enviar `https://smlich.com.ar/sitemap.xml` en **Google Search Console**.
