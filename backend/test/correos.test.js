import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderizar } from '../src/correos/plantillas.js';
import { haversine } from '../src/geo.js';

test('el correo de bienvenida existe en español e inglés', () => {
  assert.match(renderizar('bienvenida', 'es', { email: 'a@b.com', url: 'http://x' }).asunto, /Bienvenido/);
  assert.match(renderizar('bienvenida', 'en', { email: 'a@b.com', url: 'http://x' }).asunto, /Welcome/);
});

test('si el idioma no existe, se usa español', () => {
  assert.match(renderizar('bienvenida', 'fr', { email: 'a@b.com', url: 'http://x' }).asunto, /Bienvenido/);
});

test('el pago confirmado formatea el dinero según el idioma', () => {
  const datos = { negocio: 'Café', centavos: 9900, moneda: 'mxn', hasta: '2026-12-31T12:00:00Z' };
  assert.match(renderizar('pago_confirmado', 'es', datos).texto, /\$99\.00/);
  assert.match(renderizar('pago_confirmado', 'en', datos).texto, /MX\$99\.00/);
});

test('el resumen semanal existe en inglés', { todo: 'EJERCICIO Fase 6: traduce resumen_semanal' }, () => {
  const datos = { email: 'a@b.com', visitas: 3, detalle: [{ nombre: 'Café', visitas: 3 }] };
  assert.match(renderizar('resumen_semanal', 'en', datos).asunto, /weekly/i);
});

test('haversine en JS da lo mismo que la versión en C', () => {
  // c-tools: ./haversine 0 0 0 1 → 111.195
  assert.equal(haversine(0, 0, 0, 1).toFixed(3), '111.195');
});
