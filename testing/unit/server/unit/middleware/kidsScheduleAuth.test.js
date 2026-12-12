/**
 * Tests del módulo: Kids — kidsScheduleAuth middleware
 * Cubre: server/middleware/kidsScheduleAuth.js
 *
 * Verifica los middlewares:
 * - authorizeKidsScheduleAccess (lectura)
 * - authorizeKidsScheduleModification (modificación)
 * - authorizeScheduleModification (modificación por id)
 */

import { vi, describe, test, expect, beforeEach } from 'vitest';
import { nativeMock, nativeRequire } from '../../helpers/nativeMock.js';

// NOTA: kidsScheduleAuth.js es CJS y usa `require` nativo, que `vi.mock` no
// intercepta; los stubs se inyectan en `require.cache` antes de cargarlo.
const mockFindFirst = vi.fn();
const mockHasAdminAccessOnModule = vi.fn();
const mockGetUserNetwork = vi.fn();

// Los tres modelos comparten mockFindFirst: el middleware los consulta en
// secuencia (seminarModule → kidsSchedule → seminarEnrollment) y los tests
// encadenan `mockResolvedValueOnce` en ese orden.
nativeMock(import.meta.url, '../../../../../server/utils/database.js', {
  seminarModule: { findFirst: (...args) => mockFindFirst(...args) },
  kidsSchedule: {
    findFirst: (...args) => mockFindFirst(...args),
    findUnique: (...args) => mockFindFirst(...args),
  },
  seminarEnrollment: { findFirst: (...args) => mockFindFirst(...args) },
});

// Stub de coordinatorAuth.hasAdminAccessOnModule para control total del middleware
nativeMock(import.meta.url, '../../../../../server/middleware/coordinatorAuth.js', {
  hasAdminAccessOnModule: (...args) => mockHasAdminAccessOnModule(...args),
});

// Stub de networkUtils.getUserNetwork
nativeMock(import.meta.url, '../../../../../server/utils/networkUtils.js', {
  getUserNetwork: (...args) => mockGetUserNetwork(...args),
});

const {
  authorizeKidsScheduleAccess,
  authorizeKidsScheduleModification,
  authorizeScheduleModification,
} = nativeRequire(import.meta.url, '../../../../../server/middleware/kidsScheduleAuth.js');

const mockReq = (user, params = {}) => ({ user, params });
const mockRes = () => {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
};

describe('Módulo: Kids — kidsScheduleAuth middleware (server)', () => {
  beforeEach(() => {
    mockFindFirst.mockReset();
    mockHasAdminAccessOnModule.mockReset();
    mockGetUserNetwork.mockReset();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  describe('authorizeKidsScheduleAccess', () => {
    test('next() si ADMIN del módulo', async () => {
      mockHasAdminAccessOnModule.mockReturnValue(true);
      const req = mockReq({ id: 1, roles: ['ADMIN'] }, { moduleId: 10 });
      const res = mockRes();
      const next = vi.fn();

      await authorizeKidsScheduleAccess(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    test('next() si es profesor del módulo (seminarModule.professorIds)', async () => {
      mockHasAdminAccessOnModule.mockReturnValue(false);
      mockFindFirst.mockResolvedValueOnce({ id: 10 });
      const req = mockReq({ id: 5, roles: ['LIDER_DOCE'] }, { moduleId: 10 });
      const res = mockRes();
      const next = vi.fn();

      await authorizeKidsScheduleAccess(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    test('next() si está asignado como teacher o auxiliary', async () => {
      mockHasAdminAccessOnModule.mockReturnValue(false);
      // 1ª findFirst (seminarModule): null
      mockFindFirst.mockResolvedValueOnce(null);
      // 2ª findFirst (kidsSchedule): encuentra
      mockFindFirst.mockResolvedValueOnce({ id: 1 });

      const req = mockReq({ id: 5, roles: ['LIDER_DOCE'] }, { moduleId: 10 });
      const res = mockRes();
      const next = vi.fn();

      await authorizeKidsScheduleAccess(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    test('next() si es LIDER_DOCE/LIDER_CELULA/DISCIPULO y hay inscripción de su red', async () => {
      mockHasAdminAccessOnModule.mockReturnValue(false);
      // 1ª: seminarModule null
      mockFindFirst.mockResolvedValueOnce(null);
      // 2ª: kidsSchedule null
      mockFindFirst.mockResolvedValueOnce(null);
      // getUserNetwork
      mockGetUserNetwork.mockResolvedValue([7, 8, 9]);
      // 3ª: seminarEnrollment.findFirst (la 4ª llamada al mockFindFirst)
      mockFindFirst.mockResolvedValueOnce({ id: 100 });

      const req = mockReq({ id: 5, roles: ['DISCIPULO'] }, { moduleId: 10 });
      const res = mockRes();
      const next = vi.fn();

      await authorizeKidsScheduleAccess(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    test('403 si no cumple ningún criterio', async () => {
      mockHasAdminAccessOnModule.mockReturnValue(false);
      mockFindFirst.mockResolvedValue(null);
      mockGetUserNetwork.mockResolvedValue([]);

      const req = mockReq({ id: 5, roles: ['DISCIPULO'] }, { moduleId: 10 });
      const res = mockRes();
      const next = vi.fn();

      await authorizeKidsScheduleAccess(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
    });
  });

  describe('authorizeKidsScheduleModification', () => {
    test('next() si tiene admin access en módulo kids', () => {
      mockHasAdminAccessOnModule.mockReturnValue(true);
      const req = mockReq({ id: 1, roles: ['ADMIN'] });
      const res = mockRes();
      const next = vi.fn();

      authorizeKidsScheduleModification(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    test('403 si NO tiene admin access', () => {
      mockHasAdminAccessOnModule.mockReturnValue(false);
      const req = mockReq({ id: 1, roles: ['DISCIPULO'] });
      const res = mockRes();
      const next = vi.fn();

      authorizeKidsScheduleModification(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
    });
  });

  describe('authorizeScheduleModification', () => {
    test('next() si tiene admin access (sin consultar schedule)', async () => {
      mockHasAdminAccessOnModule.mockReturnValue(true);
      const req = mockReq({ id: 1, roles: ['ADMIN'] }, { id: 5 });
      const res = mockRes();
      const next = vi.fn();

      await authorizeScheduleModification(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    test('403 si NO tiene admin access', async () => {
      mockHasAdminAccessOnModule.mockReturnValue(false);
      // El cronograma sí existe (si no, respondería 404)
      mockFindFirst.mockResolvedValueOnce({ id: 5, moduleId: 10 });
      const req = mockReq({ id: 1, roles: ['DISCIPULO'] }, { id: 5 });
      const res = mockRes();
      const next = vi.fn();

      await authorizeScheduleModification(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
    });
  });
});