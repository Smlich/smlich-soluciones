// TODO: completar con el dominio definitivo de SMlich Soluciones IT cuando esté activo
// y habilitar canonical, og:url, og:image absolutos y sitemap.xml.
export const SITE_URL = '';

export const BRAND_NAME = 'SMlich Soluciones IT';
export const LOCATION = 'Tucumán, Argentina';

export const WHATSAPP_NUMBER = '5493816168898';
export const WHATSAPP_DISPLAY = '+54 9 381 616 8898';
export const WHATSAPP_MESSAGE = 'Hola SMlich, quiero consultar por una página web.';
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

export const NAV_LINKS = [
  { label: 'Capacidades', href: '#capacidades' },
  { label: 'Stack', href: '#stack' },
  { label: 'Caso real', href: '#caso' },
  { label: 'Contacto', href: '#contacto' },
];

export const TERMINAL_CHECKS = [
  {
    cmd: '$ npm test',
    result: '✓ 180 tests (111 API/utilidades + 69 del juego)',
    delayClass: 'terminal-line--1',
  },
  {
    cmd: '$ npm run verify:seo',
    result: '✓ 995 comprobaciones SEO / Schema / Open Graph',
    delayClass: 'terminal-line--2',
  },
  {
    cmd: '$ npm run verify:responsive',
    result: '✓ 14 páginas × 7 viewports en Chrome headless',
    delayClass: 'terminal-line--3',
  },
  {
    cmd: '$ npm audit --omit=dev',
    result: '✓ 0 vulnerabilidades',
    delayClass: 'terminal-line--4',
  },
  {
    cmd: 'Lighthouse móvil (Home)',
    result: '100 · 100 · 100 · 100',
    delayClass: 'terminal-line--5',
    highlight: true,
  },
];
