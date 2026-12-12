/**
 * Tests del módulo: Coordinadores (transversal)
 * Cubre: server/middleware/coordinatorAuth.js (helpers puros exportados)
 *
 * Cubre funciones puras de coordinatorAuth:
 * - normalizeModuleName
 * - getCurrentModule
 * - hasAdminAccessOnModule
 * - getVisibleRoles
 *
 * No cubre los middlewares async (isModuleCoordinator, etc.) que requieren
 * consultas masivas a Prisma — se abordarán con tests de integración HTTP.
 */

import { vi, describe, test, expect, beforeEach } from 'vitest';
import { nativeMock, nativeRequire } from '../../helpers/nativeMock.js';

// Mockear database para evitar conexión real (los middlewares async lo importan).
// NOTA: coordinatorAuth.js es CJS y usa `require` nativo, que `vi.mock` no
// intercepta; los stubs se inyectan en `require.cache` antes de cargarlo.
const mockGetUserNetwork = vi.fn();

nativeMock(import.meta.url, '../../../../../server/utils/database.js', {});
nativeMock(import.meta.url, '../../../../../server/utils/networkUtils.js', {
  getUserNetwork: (...args) => mockGetUserNetwork(...args),
});

const {
  normalizeModuleName,
  getCurrentModule,
  hasAdminAccessOnModule,
  getVisibleRoles,
  AVAILABLE_MODULES,
  MANAGABLE_ROLES,
  PROTECTED_ROLES,
  GLOBAL_PROTECTED_ROLES,
} = nativeRequire(import.meta.url, '../../../../../server/middleware/coordinatorAuth.js');

describe('Módulo: Coordinadores — Middleware (server)', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  describe('normalizeModuleName', () => {
    test('lowercase + trim + guiones por espacios', () => {
      expect(normalizeModuleName('Escuela de Artes')).toBe('escuela-de-artes');
    });
    test('maneja null/undefined/empty', () => {
      expect(normalizeModuleName('')).toBe('');
      expect(normalizeModuleName(null)).toBe('');
      expect(normalizeModuleName(undefined)).toBe('');
    });
  });

  describe('getCurrentModule', () => {
    test('extrae el módulo de req.params.module', () => {
      expect(getCurrentModule({ params: { module: 'Ganar' }, path: '/api/x' })).toBe('ganar');
    });

    test('extrae el módulo de req.query.module', () => {
      expect(getCurrentModule({ query: { module: 'Consolidar' }, path: '/api/x' })).toBe('consolidar');
    });

    test('extrae el módulo de la URL (primer segmento válido)', () => {
      expect(getCurrentModule({ path: '/api/escuela-de-artes/cursos' })).toBe('escuela-de-artes');
    });

    test('devuelve string vacío si no encuentra módulo', () => {
      expect(getCurrentModule({ path: '/api/health' })).toBe('');
    });
  });

  describe('hasAdminAccessOnModule', () => {
    test('ADMIN siempre tiene acceso', () => {
      expect(hasAdminAccessOnModule({ roles: ['ADMIN'], moduleCoordinations: [] }, 'ganar')).toBe(true);
    });

    test('PASTOR siempre tiene acceso', () => {
      expect(hasAdminAccessOnModule({ roles: ['PASTOR'], moduleCoordinations: [] }, 'discipular')).toBe(true);
    });

    test('LIDER_DOCE NO tiene acceso automático a módulos', () => {
      expect(hasAdminAccessOnModule({ roles: ['LIDER_DOCE'], moduleCoordinations: [] }, 'ganar')).toBe(false);
    });

    test('coordinador del módulo sí tiene acceso', () => {
      const user = { roles: ['DISCIPULO'], moduleCoordinations: ['ganar'], moduleSubCoordinations: [], moduleTreasurers: [] };
      expect(hasAdminAccessOnModule(user, 'ganar')).toBe(true);
      expect(hasAdminAccessOnModule(user, 'consolidar')).toBe(false);
    });

    test('subcoordinador del módulo también tiene acceso', () => {
      const user = { roles: ['DISCIPULO'], moduleCoordinations: [], moduleSubCoordinations: ['enviar'], moduleTreasurers: [] };
      expect(hasAdminAccessOnModule(user, 'enviar')).toBe(true);
    });

    test('tesorero del módulo también tiene acceso', () => {
      const user = { roles: ['DISCIPULO'], moduleCoordinations: [], moduleSubCoordinations: [], moduleTreasurers: ['kids'] };
      expect(hasAdminAccessOnModule(user, 'kids')).toBe(true);
    });

    test('user null o moduleName vacío → false', () => {
      expect(hasAdminAccessOnModule(null, 'ganar')).toBe(false);
      expect(hasAdminAccessOnModule({ roles: ['ADMIN'] }, '')).toBe(false);
    });
  });

  describe('getVisibleRoles', () => {
    test('ADMIN/PASTOR ven roles pastorales y miembros', () => {
      const roles = getVisibleRoles({ roles: ['ADMIN'] });
      expect(roles).toContain('LIDER_DOCE');
      expect(roles).toContain('LIDER_CELULA');
      expect(roles).toContain('DISCIPULO');
    });

    test('coordinador principal ve roles maneables (incluyendo LIDER_DOCE)', () => {
      const roles = getVisibleRoles({
        roles: ['DISCIPULO'],
        isModuleCoordinator: true,
        moduleCoordinations: ['ganar'],
      });
      expect(roles).toContain('LIDER_DOCE');
    });

    test('subcoordinador/tesorero solo ve roles menores', () => {
      const roles = getVisibleRoles({
        roles: ['DISCIPULO'],
        isModuleTreasurer: true,
        moduleCoordinations: [],
      });
      expect(roles).not.toContain('LIDER_DOCE');
      expect(roles).toContain('LIDER_CELULA');
    });

    test('LIDER_DOCE ve roles básicos', () => {
      const roles = getVisibleRoles({ roles: ['LIDER_DOCE'] });
      expect(roles).toEqual(MANAGABLE_ROLES);
    });

    test('roles sin permisos especiales no ven nada', () => {
      expect(getVisibleRoles({ roles: ['DISCIPULO'] })).toEqual([]);
    });
  });

  describe('Constantes', () => {
    test('AVAILABLE_MODULES lista los módulos del sistema', () => {
      expect(AVAILABLE_MODULES).toContain('ganar');
      expect(AVAILABLE_MODULES).toContain('consolidar');
      expect(AVAILABLE_MODULES).toContain('discipular');
      expect(AVAILABLE_MODULES).toContain('kids');
    });

    test('PROTECTED_ROLES contiene roles de liderazgo', () => {
      expect(PROTECTED_ROLES).toEqual(expect.arrayContaining(['ADMIN', 'PASTOR', 'LIDER_DOCE']));
    });

    test('GLOBAL_PROTECTED_ROLES incluye ADMIN/PASTOR/LIDER_DOCE', () => {
      expect(GLOBAL_PROTECTED_ROLES).toEqual(expect.arrayContaining(['ADMIN', 'PASTOR', 'LIDER_DOCE']));
    });
  });
});