/**
 * Tests del módulo: Auth (transversal)
 * Cubre: server/middleware/auth.js
 *
 * Verifica el middleware `authenticate` que decodifica JWT y
 * adjunta req.user. Mockeamos jsonwebtoken para no depender
 * de la firma real.
 */

import { vi, describe, test, expect, beforeEach } from 'vitest';
import { nativeMock, nativeRequire } from '../../helpers/nativeMock.js';

// Variables de entorno mínimas (antes de cargar el módulo bajo prueba)
process.env.JWT_SECRET = 'test-secret';

// Mockeamos jsonwebtoken (verify) y coordinatorAuth (isModuleCoordinator).
// NOTA: auth.js es CJS y usa `require` nativo, que `vi.mock` no intercepta;
// los stubs se inyectan en `require.cache` antes de cargarlo. La resolución
// de 'jsonwebtoken' se hace desde el directorio del servidor para que la
// clave de caché coincida con la que usa auth.js.
const mockVerify = vi.fn();
const mockIsModuleCoordinator = vi.fn((req, res, next) => next());

const authUrl = new URL('../../../../../server/middleware/auth.js', import.meta.url).href;
nativeMock(authUrl, 'jsonwebtoken', {
  verify: (...args) => mockVerify(...args),
});
nativeMock(authUrl, './coordinatorAuth', {
  isModuleCoordinator: (...args) => mockIsModuleCoordinator(...args),
});

const { authenticate, isAdmin, authorize, checkCoordinatorStatus } = nativeRequire(authUrl, './auth.js');

describe('Módulo: Auth — Middleware de autenticación (server)', () => {
  beforeEach(() => {
    mockVerify.mockReset();
    mockIsModuleCoordinator.mockReset();
    mockIsModuleCoordinator.mockImplementation((req, res, next) => next());
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  const mockReq = (headers = {}) => ({ headers });
  const mockRes = () => {
    const res = {};
    res.status = vi.fn().mockReturnValue(res);
    res.json = vi.fn().mockReturnValue(res);
    return res;
  };

  describe('authenticate', () => {
    test('responde 401 si no hay header Authorization', () => {
      const req = mockReq();
      const res = mockRes();
      authenticate(req, res, vi.fn());
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: 'No token provided' });
    });

    test('responde 401 si el token es inválido', () => {
      mockVerify.mockImplementationOnce(() => { throw new Error('invalid'); });
      const req = mockReq({ authorization: 'Bearer xxx' });
      const res = mockRes();
      authenticate(req, res, vi.fn());
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: 'Invalid or expired token' });
    });

    test('extrae token del header Bearer y adjunta req.user', () => {
      mockVerify.mockReturnValueOnce({
        id: 42,
        roles: ['ADMIN'],
        moduleCoordinations: ['ganar'],
      });
      const req = mockReq({ authorization: 'Bearer valid-token' });
      const res = mockRes();
      const next = vi.fn();
      authenticate(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(req.user).toEqual({
        id: 42,
        roles: ['ADMIN'],
        mustChangePassword: false,
        moduleCoordinationsFromToken: ['ganar'],
      });
    });

    test('normaliza role singular a array', () => {
      mockVerify.mockReturnValueOnce({ id: 1, role: 'LIDER_DOCE' });
      const req = mockReq({ authorization: 'Bearer t' });
      const res = mockRes();
      authenticate(req, res, vi.fn());
      expect(req.user.roles).toEqual(['LIDER_DOCE']);
    });

    test('usa userId si id no está presente', () => {
      mockVerify.mockReturnValueOnce({ userId: 99, roles: ['DISCIPULO'] });
      const req = mockReq({ authorization: 'Bearer t' });
      const res = mockRes();
      authenticate(req, res, vi.fn());
      expect(req.user.id).toBe(99);
    });

    test('roles por defecto es array vacío si no hay info', () => {
      mockVerify.mockReturnValueOnce({ id: 5 });
      const req = mockReq({ authorization: 'Bearer t' });
      const res = mockRes();
      authenticate(req, res, vi.fn());
      expect(req.user.roles).toEqual([]);
    });
  });

  describe('isAdmin', () => {
    test('responde 401 si req.user no existe', () => {
      const res = mockRes();
      isAdmin({}, res, vi.fn());
      expect(res.status).toHaveBeenCalledWith(401);
    });

    test('responde 403 si no es ADMIN', () => {
      const res = mockRes();
      isAdmin({ user: { roles: ['DISCIPULO'] } }, res, vi.fn());
      expect(res.status).toHaveBeenCalledWith(403);
    });

    test('pasa si el usuario tiene rol ADMIN', () => {
      const next = vi.fn();
      isAdmin({ user: { roles: ['ADMIN', 'DISCIPULO'] } }, mockRes(), next);
      expect(next).toHaveBeenCalled();
    });
  });

  describe('authorize', () => {
    test('con array vacío de allowedRoles deja pasar a cualquiera autenticado', () => {
      const next = vi.fn();
      authorize([])({ user: { roles: ['DISCIPULO'] } }, mockRes(), next);
      expect(next).toHaveBeenCalled();
    });

    test('pasa si el usuario tiene al menos uno de los roles permitidos', () => {
      const next = vi.fn();
      authorize(['LIDER_DOCE', 'ADMIN'])({ user: { roles: ['LIDER_DOCE'] } }, mockRes(), next);
      expect(next).toHaveBeenCalled();
    });

    test('bloquea si el usuario no tiene ninguno de los roles', () => {
      const res = mockRes();
      authorize(['ADMIN'])({ user: { roles: ['DISCIPULO'] } }, res, vi.fn());
      expect(res.status).toHaveBeenCalledWith(403);
    });

    test('responde 401 si no hay req.user', () => {
      const res = mockRes();
      authorize(['ADMIN'])({}, res, vi.fn());
      expect(res.status).toHaveBeenCalledWith(401);
    });
  });

  describe('checkCoordinatorStatus', () => {
    test('delega en isModuleCoordinator', async () => {
      const next = vi.fn();
      await checkCoordinatorStatus({ user: { id: 1, roles: ['COORDINADOR'] } }, mockRes(), next);
      expect(mockIsModuleCoordinator).toHaveBeenCalled();
      expect(next).toHaveBeenCalled();
    });

    test('responde 401 si no hay req.user', async () => {
      const res = mockRes();
      await checkCoordinatorStatus({}, res, vi.fn());
      expect(res.status).toHaveBeenCalledWith(401);
    });
  });
});