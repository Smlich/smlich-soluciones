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

# Verificar dist/index.html, canonical, JSON-LD, CSP y assets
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

El deploy inicial se realizó desde la carpeta del proyecto mediante el MCP oficial de Netlify (`npx -y @netlify/mcp@latest --site-id 8ca40a43-d0a0-43b7-84d5-a4352e2a5355 --proxy-path "<proxy-url-temporal>"`), que sube el repo y ejecuta `npm run build` en Netlify.

## Checklist de lanzamiento en `smlich.com.ar`

1. En **Netlify → Domain management**, agregar `smlich.com.ar` (y `www.smlich.com.ar` redirigiendo al dominio apex) como dominio personalizado.
2. En el registrador **NIC Argentina / DNS**, apuntar según las instrucciones de Netlify (delegar a Netlify DNS o cargar registro A/ALIAS + CNAME `www`).
3. Esperar la emisión del certificado HTTPS de Let's Encrypt.
4. Quitar la línea `X-Robots-Tag: noindex, nofollow` (y su comentario temporal) de `public/_headers`, hacer rebuild y redeploy.
5. Enviar `https://smlich.com.ar/sitemap.xml` en **Google Search Console**.
