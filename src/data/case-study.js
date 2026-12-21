export const CASE_STUDY = {
  title: 'Caso real: Carnívoras Tucumán',
  description:
    'Tienda web multipágina de un vivero de plantas carnívoras en San Miguel de Tucumán: catálogo, pedidos por WhatsApp, panel de administración, asistente botánico con IA y un videojuego propio.',
  url: 'https://carnivorastucuman.com.ar',
  screenshot: {
    src: '/images/case/carnivoras-catalogo.png',
    width: 1280,
    height: 800,
    alt: 'Captura de escritorio del catálogo de Carnívoras Tucumán',
  },
  metrics: [
    { value: '180', label: 'tests automatizados' },
    { value: '995', label: 'comprobaciones SEO' },
    { value: '100/100/100/100', label: 'Lighthouse móvil (Home)' },
    { value: '0', label: 'vulnerabilidades en dependencias productivas' },
    { value: '0', label: 'violaciones de CSP' },
  ],
  features: [
    'Catálogo con imágenes optimizadas',
    'Carrito que arma el pedido por WhatsApp (mensajes de hasta 1800 caracteres sin romper emojis)',
    'Panel admin noindex',
    'Asistente botánico con Gemini',
    'Juego Dionaea Strike en Canvas 2D (69 tests)',
    'Álbum con fotos reales del vivero',
  ],
  security: [
    'CSP sin comodines',
    'Cookies HttpOnly, SameSite=Lax y Secure',
    'Límite de intentos de login y cuota de IA por IP hasheada (SHA-256)',
    'Secretos fuera del repositorio',
  ],
};
