/**
 * Tests del módulo: RBAC + Jerarquía (transversal)
 * Cubre: server/middleware/hierarchyMiddleware.js
 *
 * Verifica el middleware withinHierarchy que limita el acceso
 * a usuarios que están en la red del solicitante.
 */

import { vi, describe, test, expect, beforeEach } from 'vitest';
import { nativeMock, nativeRequire } from '../../helpers/nativeMock.js';

// Mockear networkUtils (getUserNetwork) — la única dependencia que necesita DB.
// NOTA: hierarchyMiddleware.js es CJS y usa `require` nativo, que `vi.mock`
// no intercepta; los stubs se inyectan en `require.cache` antes de cargarlo.
const mockGetUserNetwork = vi.fn();

nativeMock(import.meta.url, '../../../../../server/utils/database.js', {});
nativeMock(import.meta.url, '../../../../../server/utils/networkUtils.js', {
  getUserNetwork: (...args) => mockGetUserNetwork(...args),
});

const { withinHierarchy, isDescendant } = nativeRequire(
  import.meta.url,
  '../../../../../server/middleware/hierarchyMiddleware.js'
);

const mockReq = (params = {}, user = null) => ({ params, user });
const mockRes = () => {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
};

describe('Módulo: RBAC — withinHierarchy (server)', () => {
  beforeEach(() => {
    mockGetUserNetwork.mockReset();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  test('pasa al siguiente middleware si ADMIN', async () => {
    const req = mockReq({ userId: '5' }, { id: 1, roles: ['ADMIN'] });
    const res = mockRes();
    const next = vi.fn();
    await withinHierarchy('userId')(req, res, next);
    expect(next).toHaveBeenCalled();
    // No debe llamar a la red si es ADMIN
    expect(mockGetUserNetwork).not.toHaveBeenCalled();
  });

  test('responde 401 si no hay req.user', async () => {
    const req = mockReq({ userId: '5' });
    const res = mockRes();
    await withinHierarchy('userId')(req, res, vi.fn());
    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('responde 400 si el ID del target es inválido', async () => {
    const req = mockReq({ userId: 'abc' }, { id: 1, roles: ['DISCIPULO'] });
    const res = mockRes();
    await withinHierarchy('userId')(req, res, vi.fn());
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('pasa si el target es descendiente del usuario', async () => {
    mockGetUserNetwork.mockResolvedValueOnce([10, 11, 12]);
    const req = mockReq({ userId: '11' }, { id: 1, roles: ['LIDER_DOCE'] });
    const res = mockRes();
    const next = vi.fn();
    await withinHierarchy('userId')(req, res, next);
    expect(next).toHaveBeenCalled();
  });

  test('bloquea con 403 si el target NO está en la red', async () => {
    mockGetUserNetwork.mockResolvedValueOnce([20, 21]);
    const req = mockReq({ userId: '99' }, { id: 1, roles: ['LIDER_DOCE'] });
    const res = mockRes();
    await withinHierarchy('userId')(req, res, vi.fn());
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: expect.stringMatching(/Fuera de tu jerarquía/) })
    );
  });

  test('responde 403 (fail-closed) ante error inesperado de la red', async () => {
    // isDescendant captura el error y deniega (fail-closed): nunca 500 por un fallo de red
    mockGetUserNetwork.mockRejectedValueOnce(new Error('DB down'));
    const req = mockReq({ userId: '5' }, { id: 1, roles: ['LIDER_DOCE'] });
    const res = mockRes();
    await withinHierarchy('userId')(req, res, vi.fn());
    expect(res.status).toHaveBeenCalledWith(403);
  });
});

describe('isDescendant (helper puro)', () => {
  test('devuelve true si los IDs son iguales (self)', async () => {
    expect(await isDescendant(5, 5)).toBe(true);
  });

  test('devuelve false si los IDs no son numéricos', async () => {
    expect(await isDescendant('abc', 5)).toBe(false);
    expect(await isDescendant(5, 'xyz')).toBe(false);
  });

  test('devuelve true si el target está en la red', async () => {
    mockGetUserNetwork.mockResolvedValueOnce([10, 11]);
    expect(await isDescendant(1, 11)).toBe(true);
  });

  test('devuelve false si el target NO está en la red', async () => {
    mockGetUserNetwork.mockResolvedValueOnce([10, 11]);
    expect(await isDescendant(1, 99)).toBe(false);
  });
});