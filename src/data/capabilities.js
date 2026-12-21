export const CAPABILITIES = [
  {
    id: 'maquetacion',
    icon: 'LayoutTemplate',
    tag: '01 · Interfaz',
    title: 'Maquetación mobile-first y accesibilidad',
    image: {
      src: '/images/capabilities/cap-mobile.webp',
      width: 800,
      height: 450,
      alt: 'Planos de cristal oscuro representando pantallas móviles y de escritorio alineadas sobre una grilla cian',
    },
    items: [
      'HTML5 semántico',
      'Responsive de 320 px a 1440 px+',
      'Fuentes WOFF2 locales sin saltos de layout (CLS 0)',
      'Foco y teclado según WCAG',
    ],
  },
  {
    id: 'fullstack',
    icon: 'ShieldCheck',
    tag: '02 · Ingeniería',
    title: 'Ingeniería full-stack y seguridad',
    image: {
      src: '/images/capabilities/cap-fullstack.webp',
      width: 800,
      height: 450,
      alt: 'Escudo geométrico translúcido protegiendo nodos de servidor interconectados por líneas turquesa',
    },
    items: [
      'React + Vite multipágina',
      'Express 5 + MongoDB / Netlify Blobs',
      'Google OAuth (PKCE) y sesiones firmadas HttpOnly',
      'CSP estricta, validación con Zod y rate-limit',
    ],
  },
  {
    id: 'seo',
    icon: 'SearchCheck',
    tag: '03 · Crecimiento',
    title: 'SEO técnico, rendimiento y conversión',
    image: {
      src: '/images/capabilities/cap-seo.webp',
      width: 800,
      height: 450,
      alt: 'Anillos ópticos de telemetría y curvas de luz ascendentes turquesa y lima sobre vidrio oscuro',
    },
    items: [
      'HTML prerenderizado',
      'JSON-LD y feed para Google Merchant',
      'sitemap, robots.txt y llms.txt',
      'Core Web Vitals y consultas directas por WhatsApp',
    ],
  },
  {
    id: 'ia',
    icon: 'Sparkles',
    tag: '04 · A medida',
    title: 'Web + IA a medida',
    image: {
      src: '/images/capabilities/cap-ia.webp',
      width: 800,
      height: 450,
      alt: 'Núcleo cristalino neuronal emitiendo ondas de pulso turquesa y lima entre planos de obsidiana',
    },
    items: [
      'Asistentes con Gemini API con cuota diaria por IP',
      'Panel de administración con Live Customizer',
      'Videojuegos Canvas 2D en TypeScript',
    ],
  },
];
