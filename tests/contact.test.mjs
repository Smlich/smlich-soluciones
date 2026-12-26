import assert from 'node:assert/strict';
import test from 'node:test';
import { WHATSAPP_MESSAGE, WHATSAPP_NUMBER } from '../src/data/site.js';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../src/data/contact.js';

test('buildWhatsAppMessage devuelve el mensaje base sin selecciones', () => {
  assert.equal(buildWhatsAppMessage(null, null), WHATSAPP_MESSAGE);
  assert.equal(buildWhatsAppMessage(undefined, undefined), WHATSAPP_MESSAGE);
  assert.equal(buildWhatsAppMessage('desconocido', 'otro'), WHATSAPP_MESSAGE);
});

test('buildWhatsAppMessage arma mensaje con solución, objetivo o ambos', () => {
  assert.equal(
    buildWhatsAppMessage('pedidos-whatsapp', null),
    'Hola SMlich, quiero consultar por: Pedidos por WhatsApp.'
  );
  assert.equal(
    buildWhatsAppMessage(null, 'mas-consultas'),
    'Hola SMlich, quiero consultar por una página web. Objetivo principal: Recibir más consultas.'
  );
  assert.equal(
    buildWhatsAppMessage('pedidos-whatsapp', 'mas-consultas'),
    'Hola SMlich, quiero consultar por: Pedidos por WhatsApp. Objetivo principal: Recibir más consultas.'
  );
});

test('buildWhatsAppUrl genera enlace wa.me válido y correctamente codificado', () => {
  const defaultUrl = buildWhatsAppUrl(null, null);
  assert.equal(
    defaultUrl,
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`
  );

  const guidedUrl = buildWhatsAppUrl('asistente-ia', 'automatizar');
  const parsed = new URL(guidedUrl);
  assert.equal(parsed.origin, 'https://wa.me');
  assert.equal(parsed.pathname, `/${WHATSAPP_NUMBER}`);
  assert.equal(
    parsed.searchParams.get('text'),
    'Hola SMlich, quiero consultar por: Asistente con IA. Objetivo principal: Automatizar gestión.'
  );
});
