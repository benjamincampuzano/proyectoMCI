/**
 * Tests del módulo: Comunicaciones (WhatsApp links)
 * Cubre: client/src/utils/phone.js
 *
 * El módulo `phone.js` tiene una sola función que normaliza números
 * para generar links de WhatsApp (wa.me/).
 */

import { getWhatsAppPhone } from '@client-src/utils/phone.js';

describe('Módulo: Comunicaciones — getWhatsAppPhone (client)', () => {
  test('devuelve string vacío para entrada vacía o nula', () => {
    expect(getWhatsAppPhone('')).toBe('');
    expect(getWhatsAppPhone(null)).toBe('');
    expect(getWhatsAppPhone(undefined)).toBe('');
  });

  test('elimina el "+" si está presente', () => {
    expect(getWhatsAppPhone('+573001234567')).toBe('573001234567');
  });

  test('elimina caracteres no numéricos (espacios, guiones, paréntesis)', () => {
    expect(getWhatsAppPhone('+57 300 123 4567')).toBe('573001234567');
    expect(getWhatsAppPhone('(300) 123-4567')).toBe('3001234567');
    expect(getWhatsAppPhone('300-123-45-67')).toBe('3001234567');
  });

  test('prefija con 57 a celulares colombianos de 10 dígitos que empiezan con 3', () => {
    expect(getWhatsAppPhone('3001234567')).toBe('573001234567');
    expect(getWhatsAppPhone('310 999 8888')).toBe('573109998888');
  });

  test('NO prefija con 57 si el número no empieza con 3', () => {
    expect(getWhatsAppPhone('1234567890')).toBe('1234567890');
  });

  test('NO prefija con 57 si el número no tiene 10 dígitos', () => {
    expect(getWhatsAppPhone('30012345')).toBe('30012345'); // 8 dígitos
    expect(getWhatsAppPhone('300123456789012')).toBe('300123456789012'); // >10
  });
});