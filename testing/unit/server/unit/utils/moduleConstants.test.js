/**
 * Tests del módulo: Coordinadores (transversal a todos los módulos)
 * Cubre: server/utils/moduleConstants.js
 *
 * Valida el registro central de módulos del sistema:
 * - Lista de módulos conocidos (Ganar, Consolidar, Enviar, Discipular, etc.)
 * - Normalización de nombres (lowercase, sin espacios, con guiones)
 * - Validador de módulos
 */

import * as MC from '@server-utils/moduleConstants.js';

// Vitest expone el `module.exports` de CommonJS como `default` además
// de intentar inferir named exports. Accedemos vía `default` para máxima
// compatibilidad con módulos CommonJS que usan propiedades computadas
// en objetos literales (las cuales el parser estático a veces ignora).
const {
  MODULES,
  VALID_MODULES,
  isValidModule,
  normalizeModuleName,
  MODULE_DISPLAY_NAMES,
  MODULE_NETWORK_MAP,
} = MC;

describe('Módulo: Coordinadores — Constantes de módulos (server)', () => {
  describe('Constantes principales', () => {
    test('MODULES incluye los 8 módulos del sistema', () => {
      expect(MODULES.GANAR).toBe('ganar');
      expect(MODULES.CONSOLIDAR).toBe('consolidar');
      expect(MODULES.ENVIAR).toBe('enviar');
      expect(MODULES.DISCIPULAR).toBe('discipular');
      expect(MODULES.KIDS).toBe('kids');
      expect(MODULES.CONVENCIONES).toBe('convenciones');
      expect(MODULES.ENCUENTROS).toBe('encuentros');
      expect(MODULES.ARTES).toBe('escuela-de-artes');
    });

    test('VALID_MODULES contiene los mismos valores que MODULES', () => {
      expect(VALID_MODULES).toHaveLength(Object.keys(MODULES).length);
      for (const mod of Object.values(MODULES)) {
        expect(VALID_MODULES).toContain(mod);
      }
    });
  });

  describe('normalizeModuleName', () => {
    test('convierte a minúsculas', () => {
      expect(normalizeModuleName('GANAR')).toBe('ganar');
    });

    test('reemplaza espacios por guiones', () => {
      expect(normalizeModuleName('Escuela de Artes')).toBe('escuela-de-artes');
    });

    test('trimea espacios al inicio y final', () => {
      expect(normalizeModuleName('  consolidar  ')).toBe('consolidar');
    });

    test('devuelve string vacío para entradas nulas/vacías', () => {
      expect(normalizeModuleName('')).toBe('');
      expect(normalizeModuleName(null)).toBe('');
      expect(normalizeModuleName(undefined)).toBe('');
    });

    test('colapsa múltiples espacios en un solo guión', () => {
      expect(normalizeModuleName('a   b   c')).toBe('a-b-c');
    });
  });

  describe('isValidModule', () => {
    test('devuelve true para módulos válidos (case insensitive)', () => {
      expect(isValidModule('ganar')).toBe(true);
      expect(isValidModule('GANAR')).toBe(true);
      expect(isValidModule('Escuela de Artes')).toBe(true);
    });

    test('devuelve false para módulos desconocidos', () => {
      expect(isValidModule('inexistente')).toBe(false);
      expect(isValidModule('foo')).toBe(false);
    });

    test('devuelve false para entradas vacías o nulas', () => {
      expect(isValidModule('')).toBe(false);
      expect(isValidModule(null)).toBe(false);
      expect(isValidModule(undefined)).toBe(false);
    });
  });

  describe('Mapas auxiliares', () => {
    test('MODULE_DISPLAY_NAMES tiene etiqueta para cada módulo', () => {
      for (const mod of Object.values(MODULES)) {
        expect(MODULE_DISPLAY_NAMES[mod]).toBeTruthy();
      }
    });

    test('MODULE_NETWORK_MAP asigna red HOMBRES a módulos pastorales', () => {
      expect(MODULE_NETWORK_MAP[MODULES.GANAR]).toBe('HOMBRES');
      expect(MODULE_NETWORK_MAP[MODULES.CONSOLIDAR]).toBe('HOMBRES');
      expect(MODULE_NETWORK_MAP[MODULES.ENVIAR]).toBe('HOMBRES');
      expect(MODULE_NETWORK_MAP[MODULES.DISCIPULAR]).toBe('HOMBRES');
      expect(MODULE_NETWORK_MAP[MODULES.KIDS]).toBe('KIDS');
    });
  });
});