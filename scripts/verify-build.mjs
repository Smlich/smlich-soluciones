import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const indexPath = path.join(distDir, 'index.html');

let failed = false;

function check(condition, label, detail = '') {
  if (condition) {
    console.log(`OK: ${label}`);
  } else {
    failed = true;
    console.error(`FAIL: ${label}${detail ? ` — ${detail}` : ''}`);
  }
}

if (!fs.existsSync(indexPath)) {
  console.error('FAIL: no existe dist/index.html');
  process.exit(1);
}

const html = fs.readFileSync(indexPath, 'utf8');

check(!html.includes('<!--app-html-->'), 'Marcador <!--app-html--> reemplazado');
check(
  html.includes('Ingeniería web full-stack,') && html.includes('SEO técnico e IA aplicada.'),
  'H1 presente en el HTML prerenderizado'
);
check(html.includes('wa.me/5493816168898'), 'Enlace wa.me/5493816168898 presente');
check(!/\sstyle="/i.test(html), 'Sin atributos style inline en dist/index.html');
check(!/<style[\s>]/i.test(html), 'Sin etiquetas <style> inline en dist/index.html');
check(
  html.includes('aria-roledescription="carousel"'),
  'Carruseles accesibles prerenderizados'
);

const jsonLdMatches = Array.from(
  html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)
);
let hasProfessionalService = false;
let hasFaqPage = false;
for (const match of jsonLdMatches) {
  try {
    const parsed = JSON.parse(match[1]);
    if (
      parsed['@type'] === 'ProfessionalService' &&
      parsed.name === 'SMlich Soluciones IT' &&
      parsed.url === 'https://smlich.com.ar/'
    ) {
      hasProfessionalService = true;
    } else if (
      parsed['@type'] === 'FAQPage' &&
      Array.isArray(parsed.mainEntity) &&
      parsed.mainEntity.length === 5 &&
      parsed.mainEntity.every(
        (entry) =>
          entry['@type'] === 'Question' &&
          typeof entry.name === 'string' &&
          entry.acceptedAnswer?.['@type'] === 'Answer' &&
          typeof entry.acceptedAnswer?.text === 'string'
      )
    ) {
      hasFaqPage = true;
    }
  } catch (err) {
    console.error(`FAIL: JSON-LD inválido — ${err.message}`);
  }
}
check(hasProfessionalService, 'JSON-LD ProfessionalService válido con url https://smlich.com.ar/');
check(hasFaqPage, 'JSON-LD FAQPage válido con 5 preguntas en dist/index.html');

check(
  html.includes('rel="canonical" href="https://smlich.com.ar/"'),
  'Canonical https://smlich.com.ar/ presente'
);
check(
  /property="og:image"[^>]*content="https:\/\/[^"]+\/images\/og\/smlich-og\.png"/i.test(html),
  'Meta og:image dedicada smich-og.png presente en dist/index.html'
);
check(
  /name="twitter:card"/i.test(html),
  'Meta twitter:card presente en dist/index.html'
);
check(
  html.includes('data-visit-counter'),
  'Componente data-visit-counter prerenderizado en el footer'
);
check(fs.existsSync(path.join(distDir, '_headers')), 'dist/_headers presente');
check(fs.existsSync(path.join(distDir, 'favicon.svg')), 'dist/favicon.svg presente');
check(fs.existsSync(path.join(distDir, 'apple-touch-icon.png')), 'dist/apple-touch-icon.png presente');
check(fs.existsSync(path.join(distDir, 'icons', 'icon-192.png')), 'dist/icons/icon-192.png presente');
check(fs.existsSync(path.join(distDir, 'icons', 'icon-512.png')), 'dist/icons/icon-512.png presente');
check(fs.existsSync(path.join(distDir, 'images', 'og', 'smlich-og.png')), 'dist/images/og/smlich-og.png presente');
check(fs.existsSync(path.join(distDir, 'site.webmanifest')), 'dist/site.webmanifest presente');
check(fs.existsSync(path.join(distDir, 'llms.txt')), 'dist/llms.txt presente');
check(fs.existsSync(path.join(distDir, 'robots.txt')), 'dist/robots.txt presente');
check(fs.existsSync(path.join(distDir, 'sitemap.xml')), 'dist/sitemap.xml presente');

const fontsDir = path.join(distDir, 'fonts');
const expectedFonts = [
  'bricolage-grotesque-latin.woff2',
  'bricolage-grotesque-latin-ext.woff2',
  'plus-jakarta-sans-latin.woff2',
  'plus-jakarta-sans-latin-ext.woff2',
  'jetbrains-mono-latin.woff2',
  'jetbrains-mono-latin-ext.woff2',
];
const allFontsExist =
  fs.existsSync(fontsDir) && expectedFonts.every((font) => fs.existsSync(path.join(fontsDir, font)));
check(allFontsExist, 'Todos los archivos .woff2 presentes en dist/fonts');

const expectedImages = [
  'images/hero/smlich-architecture.webp',
  'images/capabilities/cap-mobile.webp',
  'images/capabilities/cap-fullstack.webp',
  'images/capabilities/cap-seo.webp',
  'images/capabilities/cap-ia.webp',
  'images/case/carnivoras-home-desktop.webp',
  'images/case/carnivoras-catalogo-desktop.webp',
  'images/case/carnivoras-vivero-desktop.webp',
  'images/case/carnivoras-cuidados-desktop.webp',
  'images/case/carnivoras-juegos-desktop.webp',
  'images/case/carnivoras-home-mobile.webp',
  'images/case/carnivoras-cart-mobile.webp',
];
const missingImages = expectedImages.filter((rel) => !fs.existsSync(path.join(distDir, rel)));
check(
  missingImages.length === 0,
  `Las ${expectedImages.length} imágenes WebP presentes en dist/images`,
  missingImages.join(', ')
);

const notFoundHtmlPath = path.join(distDir, '404.html');
const notFoundCssPath = path.join(distDir, '404.css');
check(fs.existsSync(notFoundHtmlPath), 'dist/404.html presente');
check(fs.existsSync(notFoundCssPath), 'dist/404.css presente');
if (fs.existsSync(notFoundHtmlPath)) {
  const notFoundHtml = fs.readFileSync(notFoundHtmlPath, 'utf8');
  check(
    notFoundHtml.includes('/404.css'),
    'dist/404.html enlaza hoja externa /404.css'
  );
  check(
    !/\sstyle="/i.test(notFoundHtml) && !/<style[\s>]/i.test(notFoundHtml),
    'dist/404.html sin atributos style ni etiquetas <style> inline'
  );
}

const solutionsMatch = html.match(/<section[^>]*\bid="soluciones"[\s\S]*?<\/section>/i);
const solutionsHtml = solutionsMatch ? solutionsMatch[0] : '';
check(Boolean(solutionsHtml), 'Sección #soluciones prerenderizada en dist/index.html');

const expectedSolutions = [
  'Sitio y catálogo mobile-first optimizado',
  'Carrito y consulta armada por WhatsApp',
  'Panel de administración y edición en vivo',
  'Contador de visitas y métricas propias',
  'SEO técnico, prerenderizado y Google Merchant',
  'Asistentes con IA aplicada y cuota controlada',
  'Autenticación segura y blindaje por defecto',
  'Álbum fotográfico WebP y experiencias Canvas 2D',
  'Backend propio, API REST y base de datos dual',
  'QA automatizado, pruebas e integración continua',
];
const missingSolutions = expectedSolutions.filter((title) => !solutionsHtml.includes(title));
check(
  missingSolutions.length === 0,
  'Las 10 soluciones presentes en #soluciones',
  missingSolutions.join(', ')
);

for (const label of [
  'Ejemplo concreto',
  'Para qué sirve al negocio',
  'Qué información útil aporta',
]) {
  const count = (solutionsHtml.match(new RegExp(label, 'g')) || []).length;
  check(
    count === 10,
    `10 ocurrencias exactas de "${label}" en #soluciones`,
    `encontradas: ${count}`
  );
}

check(
  fs.existsSync(path.join(rootDir, 'netlify', 'functions', 'visits.mjs')),
  'netlify/functions/visits.mjs presente'
);
check(html.includes('id="proceso"'), 'Sección #proceso prerenderizada en dist/index.html');
check(html.includes('id="faq"'), 'Sección #faq prerenderizada en dist/index.html');
check(html.includes('data-whatsapp-preview'), 'Vista previa guiada de WhatsApp presente en #contacto');

if (failed) {
  process.exit(1);
}
console.log('Verificación de build completada sin errores.');
