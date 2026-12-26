export const SOLUTION_CATEGORIES = [
  'Todas',
  'Web y ventas',
  'Gestión y datos',
  'IA e interacción',
];

export const SOLUTIONS = [
  {
    id: 'catalogo-mobile',
    category: 'Web y ventas',
    icon: 'Smartphone',
    title: 'Sitio y catálogo mobile-first optimizado',
    subtitle: 'Tu vidriera digital pensada primero para el celular, sin saltos de diseño ni esperas.',
    concreteExample:
      'En Carnívoras Tucumán funciona un catálogo con búsqueda sin tildes ni mayúsculas, filtros por especie y categoría, fotos WebP optimizadas, botón «Ampliar ↗» y diseño sin scroll horizontal desde 320 px, con fuentes WOFF2 locales (CLS 0) y accesibilidad WCAG.',
    exampleLink: {
      href: 'https://carnivorastucuman.com.ar/catalogo.html',
      label: 'Ver catálogo real',
    },
    businessValue:
      'Permite que quienes visitan desde el celular encuentren rápido lo que buscan y vean fotos reales sin trabas ni desajustes, reduciendo preguntas repetitivas sobre precios o disponibilidad.',
    usefulInfo:
      'Muestra qué categorías se filtran más, qué fichas generan mayor interés desde móvil y qué dudas conviene aclarar directo en cada producto.',
  },
  {
    id: 'pedidos-whatsapp',
    category: 'Web y ventas',
    icon: 'MessageSquareText',
    title: 'Carrito y consulta armada por WhatsApp',
    subtitle: 'Pedidos claros en un solo mensaje a tu WhatsApp, sin comisiones de pasarelas.',
    concreteExample:
      'En Carnívoras Tucumán (CartDrawer), el carrito arma un mensaje ordenado con saludo, cada planta, cantidad, precio de referencia, total estimado, retiro o envío y nota opcional en hasta 1.800 caracteres sin cortar emojis, además de registrar la consulta (POST /api/orders) y aclarar que precio y stock se confirman por chat.',
    exampleLink: {
      href: 'https://carnivorastucuman.com.ar/catalogo.html',
      label: 'Ver flujo de pedido',
    },
    businessValue:
      'Te ahorra tiempo recibiendo pedidos ordenados en un solo mensaje para confirmar stock, pago y entrega por WhatsApp, sin comisiones de pasarelas ni checkout complejo.',
    usefulInfo:
      'Registra qué productos se consultan juntos, horarios con más intención de compra, modalidad de entrega elegida y el estado de cada consulta.',
  },
  {
    id: 'panel-admin',
    category: 'Gestión y datos',
    icon: 'SlidersHorizontal',
    title: 'Panel de administración y edición en vivo (noindex)',
    subtitle: 'Control total de productos, fotos y textos de tu web sin depender de terceros.',
    concreteExample:
      'En Carnívoras Tucumán (/admin.html, protegido con noindex), el panel permite gestionar productos y stock, subir fotos al álbum, editar textos del sitio en vivo (Live Customizer) y administrar los pedidos recibidos.',
    businessValue:
      'Te da autonomía diaria para actualizar precios, pausar productos sin stock o cambiar avisos en minutos sin depender de soporte técnico por cada ajuste.',
    usefulInfo:
      'Centraliza el estado operativo en un tablero: productos activos o sin stock, consultas pendientes, clientes registrados y fotos publicadas.',
  },
  {
    id: 'contador-visitas',
    category: 'Gestión y datos',
    icon: 'Activity',
    title: 'Contador de visitas y métricas propias',
    subtitle: 'Medición real de visitas en servidor propio, sin rastreadores publicitarios.',
    concreteExample:
      'En Carnívoras Tucumán (/api/visits) y en este mismo sitio (smlich-soluciones), la persistencia serverless en Netlify Blobs aplica deduplicación por sesión y huella de 30 minutos y filtra bots, prefetch y sesiones admin sin cookies publicitarias de terceros.',
    businessValue:
      'Te permite medir el interés real en el sitio sin instalar rastreadores pesados que frenen la carga o dependan de plataformas externas.',
    usefulInfo:
      'Entrega visitas acumuladas, conteo del día en hora argentina y tendencia de los últimos 7 días para evaluar el impacto de publicaciones o cambios en la web.',
  },
  {
    id: 'seo-tecnico',
    category: 'Web y ventas',
    icon: 'SearchCheck',
    title: 'SEO técnico, prerenderizado y Google Merchant',
    subtitle: 'Base técnica para aparecer en búsquedas orgánicas y fichas enriquecidas.',
    concreteExample:
      'En Carnívoras Tucumán, el build genera 14 páginas públicas prerenderizadas, 33 bloques JSON-LD validados, sitemap.xml, robots.txt, llms.txt y merchant-feed.xml, con 995 checks SEO aprobados y Lighthouse móvil 100/100/100/100 en Home.',
    exampleLink: {
      href: 'https://carnivorastucuman.com.ar/',
      label: 'Ver sitio en producción',
    },
    businessValue:
      'Hace que buscadores tradicionales y asistentes con IA entiendan qué ofrecés y dónde operás, atrayendo búsquedas locales orgánicas sin pagar por cada clic.',
    usefulInfo:
      'Permite auditar en Search Console qué páginas indexan mejor, qué búsquedas generan impresiones, el estado de datos estructurados y la salud de Core Web Vitals.',
  },
  {
    id: 'asistentes-ia',
    category: 'IA e interacción',
    icon: 'Bot',
    title: 'Asistentes con IA aplicada y cuota controlada',
    subtitle: 'Atención automatizada 24/7 y copiloto de contenidos con límite diario de consumo.',
    concreteExample:
      'En Carnívoras Tucumán funcionan el «Doctor de carnívoras» multimodal (texto y foto) en /cuidados.html, el recomendador en /catalogo.html y un copiloto admin para redactar descripciones y textos alt, todo con Gemini API, rate-limit y cuota diaria por IP hasheada (SHA-256).',
    genericExample:
      'En una ferretería o casa de repuestos, un asistente acotado al stock real orienta compatibilidades antes de derivar al vendedor.',
    exampleLink: {
      href: 'https://carnivorastucuman.com.ar/cuidados.html',
      label: 'Ver guía y asistente',
    },
    businessValue:
      'Responde consultas iniciales las 24 horas, ayuda a elegir el producto correcto antes de escribir y acelera la redacción de fichas sin riesgo de consumos descontrolados de API.',
    usefulInfo:
      'Indica consumo diario de cuota (global y por IP), preguntas frecuentes que conviene sumar a la guía pública y consultas que derivan en catálogo.',
  },
  {
    id: 'seguridad-oauth',
    category: 'Gestión y datos',
    icon: 'ShieldCheck',
    title: 'Autenticación segura y blindaje por defecto',
    subtitle: 'Accesos verificados, validación estricta en servidor y CSP sin comodines.',
    concreteExample:
      'En Carnívoras Tucumán, el acceso de clientes usa Google OAuth 2.0 + PKCE para precargar datos o guardar puntajes, con cookies HttpOnly; SameSite=Lax, validación estricta con Zod, límites de carga (413), bloqueo por intentos de login admin y CSP estricta sin comodines (0 violaciones).',
    businessValue:
      'Protege el panel, el catálogo y las consultas contra accesos indebidos, manipulación de precios desde el navegador o saturación automática de endpoints.',
    usefulInfo:
      'Aporta trazabilidad de usuarios autenticados frente a consultas anónimas, registros de bloqueos por límite de intentos y verificación automática de cabeceras seguras.',
  },
  {
    id: 'interactivo-galeria',
    category: 'IA e interacción',
    icon: 'Gamepad2',
    title: 'Álbum fotográfico WebP y experiencias Canvas 2D',
    subtitle: 'Galería real optimizada y propuestas interactivas a medida para tu marca.',
    concreteExample:
      'En Carnívoras Tucumán convive un álbum real de 27 fotos optimizadas (/vivero.html) con minijuegos propios en TypeScript y Canvas 2D (Dionaea Strike con 69 tests automatizados y Vivero Carnívoro en /juegos.html).',
    genericExample:
      'En un local gastronómico o marca educativa, un álbum real y un minijuego temático acompañan campañas o fechas especiales.',
    exampleLink: {
      href: 'https://carnivorastucuman.com.ar/vivero.html',
      label: 'Ver álbum real',
    },
    businessValue:
      'Diferencia la marca frente a plantillas genéricas, refuerza la confianza mostrando trabajo real del lugar y logra que quienes visitan vuelvan o recomienden el sitio.',
    usefulInfo:
      'Muestra qué fotos o experiencias generan más interacción y guarda puntajes asociados a cuentas verificadas para eventuales sorteos o dinámicas de fidelización.',
  },
  {
    id: 'backend-bd',
    category: 'Gestión y datos',
    icon: 'Database',
    title: 'Backend propio, API REST y base de datos dual',
    subtitle: 'Portabilidad entre hosting serverless sin costo fijo y servidor Node dedicado.',
    concreteExample:
      'En Carnívoras Tucumán, la misma API (/api/*) corre en producción sin costo fijo sobre Netlify Functions + Netlify Blobs y mantiene paridad funcional con Express 5 + MongoDB Atlas (Mongoose) para servidores Node dedicados, validando datos en el servidor con Zod.',
    genericExample:
      'Una distribuidora o academia puede arrancar serverless y migrar a servidor propio sin reescribir la web.',
    businessValue:
      'Evita quedar atado a plataformas cerradas, asegura que precios y reglas del negocio se validen en el servidor y permite escalar sin rehacer el sitio desde cero.',
    usefulInfo:
      'Centraliza en un almacenamiento estructurado y auditable el catálogo, el stock, las consultas, los usuarios y el estado operativo (GET /api/health).',
  },
  {
    id: 'qa-ci',
    category: 'Gestión y datos',
    icon: 'CheckSquare',
    title: 'QA automatizado, pruebas e integración continua',
    subtitle: 'Controles automáticos de código, SEO, móvil y seguridad antes de cada deploy.',
    concreteExample:
      'En Carnívoras Tucumán, cada cambio pasa por tests automatizados de API y juego (Node test runner + tsx --test, 69 tests en Dionaea Strike), verify:seo (995 comprobaciones), auditoría Chrome headless multi-viewport (320 px–1440 px), Lighthouse móvil (100/100/100/100 en Home), npm audit (0 vulnerabilidades productivas), GitHub Actions y Dependabot.',
    businessValue:
      'Reduce el riesgo de publicar fallas en móvil, romper el SEO o sumar dependencias inseguras cuando el sitio crece o se actualiza seguido.',
    usefulInfo:
      'Entrega evidencia medible antes de cada despliegue: tests aprobados, 0 errores de consola o CSP, cobertura SEO y alertas tempranas de dependencias.',
  },
];
