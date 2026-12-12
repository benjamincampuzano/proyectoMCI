/**
 * Tests del módulo: Discipular (Escuela)
 * Cubre: server/utils/levelConstants.js
 *
 * Valida la configuración de niveles de la Escuela de Discipulado:
 * - 6 niveles (3 niveles × 2 secciones)
 * - Códigos únicos
 * - Helpers de búsqueda por código y número de módulo
 */

import { describe, test, expect } from 'vitest';
import {
  SCHOOL_LEVELS,
  getLevelByCode,
  getLevelByModuleNumber,
} from '@server-utils/levelConstants.js';

describe('Módulo: Discipular — Constantes de niveles (server)', () => {
  test('define exactamente 6 niveles (3 niveles × 2 secciones)', () => {
    expect(SCHOOL_LEVELS).toHaveLength(6);
  });

  test('cada nivel tiene los campos requeridos', () => {
    for (const level of SCHOOL_LEVELS) {
      expect(level).toHaveProperty('nivel');
      expect(level).toHaveProperty('seccion');
      expect(level).toHaveProperty('name');
      expect(level).toHaveProperty('moduleNumber');
      expect(level).toHaveProperty('code');
    }
  });

  test('los códigos son únicos', () => {
    const codes = SCHOOL_LEVELS.map(l => l.code);
    expect(new Set(codes).size).toBe(codes.length);
  });

  test('los moduleNumber son únicos y van del 1 al 6', () => {
    const nums = SCHOOL_LEVELS.map(l => l.moduleNumber).sort((a, b) => a - b);
    expect(nums).toEqual([1, 2, 3, 4, 5, 6]);
  });

  test('getLevelByCode devuelve el nivel correcto', () => {
    const level = getLevelByCode('N1A');
    expect(level).toBeDefined();
    expect(level.name).toBe('Pastoreados en su amor');
    expect(level.moduleNumber).toBe(1);
  });

  test('getLevelByCode devuelve undefined para códigos inexistentes', () => {
    expect(getLevelByCode('N99Z')).toBeUndefined();
    expect(getLevelByCode('')).toBeUndefined();
  });

  test('getLevelByModuleNumber devuelve el nivel correcto', () => {
    const level = getLevelByModuleNumber(5);
    expect(level).toBeDefined();
    expect(level.code).toBe('N3A');
  });

  test('getLevelByModuleNumber devuelve undefined para números fuera de rango', () => {
    expect(getLevelByModuleNumber(0)).toBeUndefined();
    expect(getLevelByModuleNumber(100)).toBeUndefined();
  });
});