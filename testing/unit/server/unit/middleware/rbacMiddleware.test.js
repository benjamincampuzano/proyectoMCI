/**
 * Tests del módulo: RBAC (transversal a todos los módulos)
 * Cubre: server/middleware/rbacMiddleware.js
 *
 * Verifica requirePermission: middleware que valida que req.user
 * tenga un permiso específico.
 */

import { vi, describe, test, expect, beforeEach } from 'vitest';
import { requirePermission } from '@server-middleware/rbacMiddleware.js';

// Helper para crear req/res mock
const mockReq = (user) => ({ user });
const mockRes = () => {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
};

describe('Módulo: RBAC — requirePermission (server)', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  test('pasa al siguiente middleware si el usuario tiene el permiso', () => {
    const req = mockReq({ permissions: ['users:read', 'users:write'] });
    const res = mockRes();
    const next = vi.fn();

    requirePermission('users:write')(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });

  test('responde 403 si el usuario no tiene el permiso', () => {
    const req = mockReq({ permissions: ['users:read'] });
    const res = mockRes();
    const next = vi.fn();

    requirePermission('users:write')(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ error: 'Permiso denegado' });
  });

  test('responde 403 si req.user es null', () => {
    const req = mockReq(null);
    const res = mockRes();
    const next = vi.fn();

    requirePermission('users:write')(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ error: 'Access denied: No permissions found.' });
  });

  test('responde 403 si req.user no tiene el array permissions', () => {
    const req = mockReq({ id: 5 });
    const res = mockRes();
    const next = vi.fn();

    requirePermission('users:write')(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(403);
  });
});