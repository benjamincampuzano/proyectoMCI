/**
 * Tests del módulo: Auditoría (transversal)
 * Cubre: server/utils/auditLogger.js
 *
 * Verifica que el logger de auditoría construye la llamada correcta
 * a Prisma. Mockeamos el cliente de Prisma para no tocar la BD real.
 */

import { vi, describe, test, expect, beforeEach } from 'vitest';
import { nativeMock, nativeRequire } from '../../helpers/nativeMock.js';

// Mock del cliente Prisma.
// NOTA: auditLogger.js es CJS y usa `require` nativo, que `vi.mock` no
// intercepta; el stub se inyecta en `require.cache` antes de cargarlo.
const mockAuditLogCreate = vi.fn().mockResolvedValue({ id: 1 });

nativeMock(import.meta.url, '../../../../../server/utils/database.js', {
  auditLog: { create: mockAuditLogCreate },
});

const { logActivity } = nativeRequire(import.meta.url, '../../../../../server/utils/auditLogger.js');

describe('Módulo: Auditoría — Logger de actividad (server)', () => {
  beforeEach(() => {
    mockAuditLogCreate.mockClear();
  });

  test('llama a prisma.auditLog.create con los campos normalizados', async () => {
    await logActivity(5, 'CREATE', 'User', 10, { foo: 'bar' }, '127.0.0.1', 'Mozilla/5.0');

    expect(mockAuditLogCreate).toHaveBeenCalledTimes(1);
    const [call] = mockAuditLogCreate.mock.calls[0];
    expect(call.data).toEqual({
      userId: 5,
      action: 'CREATE',
      entityType: 'User',
      entityId: 10,
      details: { foo: 'bar' },
      ipAddress: '127.0.0.1',
      userAgent: 'Mozilla/5.0',
    });
  });

  test('acepta userId null y entityId null', async () => {
    await logActivity(null, 'LOGIN', 'Session', null, null, null, null);
    const [call] = mockAuditLogCreate.mock.calls[0];
    expect(call.data.userId).toBe(null);
    expect(call.data.entityId).toBe(null);
    expect(call.data.details).toBe(null);
  });

  test('parsea userId string a entero', async () => {
    await logActivity('42', 'UPDATE', 'User', '7', null, null, null);
    const [call] = mockAuditLogCreate.mock.calls[0];
    expect(call.data.userId).toBe(42);
    expect(call.data.entityId).toBe(7);
  });

  test('no lanza excepción si Prisma falla (silencioso en dev)', async () => {
    mockAuditLogCreate.mockRejectedValueOnce(new Error('DB down'));
    // El logger atrapa el error en dev (NODE_ENV != production)
    await expect(logActivity(1, 'X', 'Y', null)).resolves.toBeUndefined();
  });
});