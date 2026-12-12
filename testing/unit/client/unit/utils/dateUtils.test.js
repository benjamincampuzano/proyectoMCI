/**
 * Tests del módulo: Consolidar (asistencia) - manejo de fechas
 * Cubre: client/src/utils/dateUtils.js
 *
 * Helpers de fecha que respetan la zona horaria local (Colombia UTC-5)
 * para evitar problemas con toISOString().
 */

import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  getLocalDateString,
  getTodayString,
  formatDateSpanish,
  toLocaleDateString,
} from '@client-src/utils/dateUtils.js';

describe('Módulo: Consolidar — Utilidades de fecha (client)', () => {
  describe('getLocalDateString', () => {
    test('formatea como YYYY-MM-DD', () => {
      const r = getLocalDateString(new Date(2026, 0, 15)); // 15 ene 2026 local
      expect(r).toBe('2026-01-15');
    });

    test('rellena con ceros a la izquierda', () => {
      expect(getLocalDateString(new Date(2026, 2, 5))).toBe('2026-03-05');
      expect(getLocalDateString(new Date(2026, 8, 9))).toBe('2026-09-09');
    });

    test('acepta string ISO', () => {
      const r = getLocalDateString('2026-07-20T15:00:00Z');
      // El resultado depende de la zona horaria del runner; verificamos el formato
      expect(r).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    test('usa la fecha actual si no se pasa argumento', () => {
      const today = new Date();
      const expected = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      expect(getLocalDateString()).toBe(expected);
    });
  });

  describe('getTodayString', () => {
    test('devuelve la fecha actual en formato YYYY-MM-DD', () => {
      const r = getTodayString();
      expect(r).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });

  describe('formatDateSpanish', () => {
    test('devuelve "..." para entrada vacía o nula', () => {
      expect(formatDateSpanish(null)).toBe('...');
      expect(formatDateSpanish('')).toBe('...');
    });

    test('formatea en español (es-CO)', () => {
      const r = formatDateSpanish('2026-05-15');
      // Verifica que contenga el mes en español (mayo)
      expect(r.toLowerCase()).toContain('mayo');
      expect(r).toMatch(/2026/);
      expect(r).toMatch(/15/);
    });

    test('devuelve el string original ante error de parseo', () => {
      expect(formatDateSpanish('no-es-fecha')).toBe('no-es-fecha');
    });
  });

  describe('toLocaleDateString', () => {
    test('devuelve string vacío para entrada nula/vacía', () => {
      expect(toLocaleDateString(null)).toBe('');
      expect(toLocaleDateString('')).toBe('');
    });

    test('formatea con formato por defecto (en-CA → YYYY-MM-DD)', () => {
      expect(toLocaleDateString('2026-08-06')).toBe('2026-08-06');
    });
  });
});