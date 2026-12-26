import { WHATSAPP_MESSAGE, WHATSAPP_NUMBER } from './site.js';

export const CONTACT_SOLUTIONS = [
  { id: 'sitio-catalogo', label: 'Sitio o catálogo web' },
  { id: 'pedidos-whatsapp', label: 'Pedidos por WhatsApp' },
  { id: 'seo-rendimiento', label: 'SEO y rendimiento' },
  { id: 'asistente-ia', label: 'Asistente con IA' },
  { id: 'a-medida', label: 'Desarrollo a medida' },
];

export const CONTACT_GOALS = [
  { id: 'mas-consultas', label: 'Recibir más consultas' },
  { id: 'mostrar-negocio', label: 'Mostrar mi negocio' },
  { id: 'automatizar', label: 'Automatizar gestión' },
  { id: 'mejorar-web', label: 'Mejorar mi web actual' },
];

export function buildWhatsAppMessage(solutionId = null, goalId = null) {
  const solution = CONTACT_SOLUTIONS.find((item) => item.id === solutionId);
  const goal = CONTACT_GOALS.find((item) => item.id === goalId);

  if (!solution && !goal) {
    return WHATSAPP_MESSAGE;
  }

  const parts = [];
  if (solution) {
    parts.push(`Hola SMlich, quiero consultar por: ${solution.label}.`);
  } else {
    parts.push('Hola SMlich, quiero consultar por una página web.');
  }

  if (goal) {
    parts.push(`Objetivo principal: ${goal.label}.`);
  }

  return parts.join(' ');
}

export function buildWhatsAppUrl(solutionId = null, goalId = null) {
  const message = buildWhatsAppMessage(solutionId, goalId);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
