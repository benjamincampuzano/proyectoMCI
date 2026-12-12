/**
 * Tests del módulo: Coordinadores / RBAC — modulePermissions
 * Cubre: server/middleware/modulePermissions.js
 *
 * Valida helpers de permisos a nivel de módulo:
 * - hasAdminAccessOnModule (puro)
 * - requireModuleAdmin (middleware)
 * - requireModuleCoordinator (middleware)
 * - hasModuleAdminAccess
 * - isAnyModuleCoordinator
 * - getUserCoordinatedModules
 * - checkModulePermission
 */

import { vi, describe, test, expect, beforeEach } from 'vitest';
import { nativeMock, nativeRequire } from '../../helpers/nativeMock.js';

// Mock Prisma: middleware lo usa a través de moduleCoordinator.findFirst/findMany.
// NOTA: modulePermissions.js es CJS y usa `require` nativo, que `vi.mock` no
// intercepta; el stub se inyecta en `require.cache` antes de cargarlo.
const mockFindFirst = vi.fn();
const mockFindMany = vi.fn();

nativeMock(import.meta.url, '../../../../../server/utils/database.js', {
  moduleCoordinator: {
    findFirst: (...args) => mockFindFirst(...args),
    findMany: (...args) => mockFindMany(...args),
  },
});

const {
  hasAdminAccessOnModule,
  requireModuleAdmin,
  requireModuleCoordinator,
  hasModuleAdminAccess,
  isAnyModuleCoordinator,
  getUserCoordinatedModules,
  checkModulePermission,
} = nativeRequire(import.meta.url, '../../../../../server/middleware/modulePermissions.js');

const mockReq = (user, params = {}) => ({ user, params });
const mockRes = () => {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
};

describe('Módulo: Coordinadores — modulePermissions (server)', () => {
  beforeEach(() => {
    mockFindFirst.mockReset();
    mockFindMany.mockReset();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  describe('hasAdminAccessOnModule (puro)', () => {
    test('ADMIN global → true', () => {
      const user = { roles: ['ADMIN'] };
      expect(hasAdminAccessOnModule(user, 'ganar')).toBe(true);
    });

    test('PASTOR global → true', () => {
      const user = { roles: ['PASTOR'] };
      expect(hasAdminAccessOnModule(user, 'consolidar')).toBe(true);
    });

    test('coordinador del módulo → true', () => {
      const user = {
        roles: ['LIDER_DOCE'],
        moduleCoordinations: ['ganar'],
      };
      expect(hasAdminAccessOnModule(user, 'ganar')).toBe(true);
    });

    test('subcoordinador del módulo → true', () => {
      const user = {
        roles: ['DISCIPULO'],
        moduleSubCoordinations: ['discipular'],
      };
      expect(hasAdminAccessOnModule(user, 'discipular')).toBe(true);
    });

    test('tesorero del módulo → true', () => {
      const user = {
        roles: ['DISCIPULO'],
        moduleTreasurers: ['convenciones'],
      };
      expect(hasAdminAccessOnModule(user, 'convenciones')).toBe(true);
    });

    test('coordinador de OTRO módulo → false', () => {
      const user = {
        roles: ['LIDER_DOCE'],
        moduleCoordinations: ['consolidar'],
      };
      expect(hasAdminAccessOnModule(user, 'ganar')).toBe(false);
    });

    test('usuario null → false', () => {
      expect(hasAdminAccessOnModule(null, 'ganar')).toBe(false);
    });

    test('módulo vacío → false', () => {
      expect(hasAdminAccessOnModule({ roles: ['ADMIN'] }, '')).toBe(false);
    });

    test('DISCIPULO sin coordinación → false', () => {
      expect(hasAdminAccessOnModule({ roles: ['DISCIPULO'] }, 'ganar')).toBe(false);
    });
  });

  describe('hasModuleAdminAccess', () => {
    test('usuario null → false', async () => {
      expect(await hasModuleAdminAccess(null, 'ganar')).toBe(false);
    });
    test('módulo vacío → false', async () => {
      expect(await hasModuleAdminAccess({ roles: ['ADMIN'] }, '')).toBe(false);
    });
    test('ADMIN global → true sin consultar Prisma', async () => {
      const user = { roles: ['ADMIN'], id: 1 };
      const r = await hasModuleAdminAccess(user, 'ganar');
      expect(r).toBe(true);
      expect(mockFindFirst).not.toHaveBeenCalled();
    });
    test('coordinador encontrado en DB → true', async () => {
      mockFindFirst.mockResolvedValue({ id: 1, userId: 5 });
      const user = { roles: ['LIDER_DOCE'], id: 5 };
      const r = await hasModuleAdminAccess(user, 'GANAR');
      expect(r).toBe(true);
      expect(mockFindFirst).toHaveBeenCalled();
    });
    test('no es coordinador ni ADMIN → false', async () => {
      mockFindFirst.mockResolvedValue(null);
      const user = { roles: ['LIDER_DOCE'], id: 5 };
      const r = await hasModuleAdminAccess(user, 'ganar');
      expect(r).toBe(false);
    });
  });

  describe('requireModuleAdmin middleware', () => {
    test('401 si no hay req.user', async () => {
      const req = mockReq(null);
      const res = mockRes();
      const next = vi.fn();

      await requireModuleAdmin('ganar')(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(401);
    });

    test('403 si no tiene acceso al módulo', async () => {
      mockFindFirst.mockResolvedValue(null);
      const req = mockReq({ roles: ['DISCIPULO'], id: 1 });
      const res = mockRes();
      const next = vi.fn();

      await requireModuleAdmin('ganar')(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalled();
    });

    test('next() si ADMIN global', async () => {
      const req = mockReq({ roles: ['ADMIN'], id: 1 });
      const res = mockRes();
      const next = vi.fn();

      await requireModuleAdmin('ganar')(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(req.hasModuleAdminAccess).toBe(true);
    });

    test('next() si coordinador del módulo', async () => {
      mockFindFirst.mockResolvedValue({ id: 1, userId: 5 });
      const req = mockReq({ roles: ['LIDER_DOCE'], id: 5 });
      const res = mockRes();
      const next = vi.fn();

      await requireModuleAdmin('GANAR')(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(req.hasModuleAdminAccess).toBe(true);
    });
  });

  describe('requireModuleCoordinator middleware', () => {
    test('401 si no hay req.user', async () => {
      const req = mockReq(null);
      const res = mockRes();
      const next = vi.fn();

      await requireModuleCoordinator('ganar')(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
    });

    test('403 si NO es coordinador del módulo', async () => {
      mockFindFirst.mockResolvedValue(null);
      const req = mockReq({ roles: ['ADMIN'], id: 1 });
      const res = mockRes();
      const next = vi.fn();

      await requireModuleCoordinator('ganar')(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
    });

    test('next() si es coordinador; adjunta isModuleCoordinatorOf normalizado', async () => {
      mockFindFirst.mockResolvedValue({ id: 1, userId: 5 });
      const req = mockReq({ roles: ['LIDER_DOCE'], id: 5 });
      const res = mockRes();
      const next = vi.fn();

      await requireModuleCoordinator('Escuela de Artes')(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(req.isModuleCoordinatorOf).toBe('escuela-de-artes');
    });
  });

  describe('isAnyModuleCoordinator', () => {
    test('true si ya tiene moduleCoordinations cargadas', async () => {
      const user = { id: 1, moduleCoordinations: ['ganar'] };
      const r = await isAnyModuleCoordinator(user);
      expect(r).toBe(true);
      expect(mockFindFirst).not.toHaveBeenCalled();
    });

    test('true si Prisma encuentra una coordinación', async () => {
      mockFindFirst.mockResolvedValue({ id: 1 });
      const user = { id: 1 };
      const r = await isAnyModuleCoordinator(user);
      expect(r).toBe(true);
    });

    test('false si no encuentra ninguna', async () => {
      mockFindFirst.mockResolvedValue(null);
      const user = { id: 1 };
      const r = await isAnyModuleCoordinator(user);
      expect(r).toBe(false);
    });

    test('false si user es null', async () => {
      expect(await isAnyModuleCoordinator(null)).toBe(false);
    });
  });

  describe('getUserCoordinatedModules', () => {
    test('retorna array de nombres de módulos', async () => {
      mockFindMany.mockResolvedValue([
        { moduleName: 'ganar' },
        { moduleName: 'discipular' },
      ]);
      const r = await getUserCoordinatedModules({ id: 5 });
      expect(r).toEqual(['ganar', 'discipular']);
    });

    test('retorna [] si no hay coordinaciones', async () => {
      mockFindMany.mockResolvedValue([]);
      const r = await getUserCoordinatedModules({ id: 5 });
      expect(r).toEqual([]);
    });

    test('retorna [] si user es null', async () => {
      const r = await getUserCoordinatedModules(null);
      expect(r).toEqual([]);
    });
  });

  describe('checkModulePermission', () => {
    test('sin user → NONE', async () => {
      const r = await checkModulePermission(null, 'ganar');
      expect(r.hasAccess).toBe(false);
      expect(r.accessLevel).toBe('NONE');
    });

    test('sin módulo → NONE', async () => {
      const r = await checkModulePermission({ roles: ['ADMIN'] }, '');
      expect(r.hasAccess).toBe(false);
    });

    test('ADMIN → ADMIN level', async () => {
      const r = await checkModulePermission({ roles: ['ADMIN'] }, 'ganar');
      expect(r.accessLevel).toBe('ADMIN');
      expect(r.hasAccess).toBe(true);
    });

    test('PASTOR → ADMIN level', async () => {
      const r = await checkModulePermission({ roles: ['PASTOR'] }, 'ganar');
      expect(r.accessLevel).toBe('ADMIN');
    });

    test('coordinador del módulo → MODULE_ADMIN', async () => {
      mockFindFirst.mockResolvedValue({ id: 1 });
      const r = await checkModulePermission({ roles: ['LIDER_DOCE'], id: 5 }, 'ganar');
      expect(r.accessLevel).toBe('MODULE_ADMIN');
    });

    test('coordinador de OTRO módulo → NONE', async () => {
      mockFindFirst.mockResolvedValue(null);
      const r = await checkModulePermission({ roles: ['LIDER_DOCE'], id: 5 }, 'ganar');
      expect(r.accessLevel).toBe('NONE');
      expect(r.hasAccess).toBe(false);
    });
  });
});