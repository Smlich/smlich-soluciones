import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '..', 'dist');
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
check(
  html.includes('aria-roledescription="carousel"'),
  'Carruseles accesibles prerenderizados'
);

const jsonLdMatch = html.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
let jsonLdOk = false;
if (jsonLdMatch) {
  try {
    const parsed = JSON.parse(jsonLdMatch[1]);
    jsonLdOk = parsed['@type'] === 'ProfessionalService' && parsed.name === 'SMlich Soluciones IT';
  } catch (err) {
    console.error(`FAIL: JSON-LD inválido — ${err.message}`);
  }
}
check(jsonLdOk, 'JSON-LD ProfessionalService válido');

check(
  html.includes('rel="canonical" href="https://smlich.com.ar/"'),
  'Canonical https://smlich.com.ar/ presente'
);
check(fs.existsSync(path.join(distDir, '_headers')), 'dist/_headers presente');
check(fs.existsSync(path.join(distDir, 'favicon.svg')), 'dist/favicon.svg presente');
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

if (failed) {
  process.exit(1);
}
console.log('Verificación de build completada sin errores.');
