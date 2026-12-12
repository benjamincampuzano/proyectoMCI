/**
 * Tests del módulo: Discipular
 * Cubre: server/utils/schoolUtils.js
 *
 * Helper para determinar si un módulo de la escuela fue completado
 * según la inscripción (regla: finalGrade >= 3, escala 1-5).
 */

import { isModuleCompleted } from '@server-utils/schoolUtils.js';

describe('Módulo: Discipular — Utilidades de escuela (server)', () => {
  describe('isModuleCompleted', () => {
    test('devuelve false si la inscripción es null o undefined', () => {
      expect(isModuleCompleted(null)).toBe(false);
      expect(isModuleCompleted(undefined)).toBe(false);
    });

    test('devuelve true si finalGrade >= 3', () => {
      expect(isModuleCompleted({ finalGrade: 3 })).toBe(true);
      expect(isModuleCompleted({ finalGrade: 4 })).toBe(true);
      expect(isModuleCompleted({ finalGrade: 5 })).toBe(true);
    });

    test('devuelve false si finalGrade < 3', () => {
      expect(isModuleCompleted({ finalGrade: 2.9 })).toBe(false);
      expect(isModuleCompleted({ finalGrade: 0 })).toBe(false);
    });

    test('devuelve false si finalGrade es null o undefined', () => {
      expect(isModuleCompleted({ finalGrade: null })).toBe(false);
      expect(isModuleCompleted({ finalGrade: undefined })).toBe(false);
    });

    test('devuelve false si finalGrade es NaN', () => {
      expect(isModuleCompleted({ finalGrade: NaN })).toBe(false);
    });

    test('devuelve false si finalGrade no es un número', () => {
      expect(isModuleCompleted({ finalGrade: '3' })).toBe(false);
      expect(isModuleCompleted({ finalGrade: 'aprobado' })).toBe(false);
    });
  });
});