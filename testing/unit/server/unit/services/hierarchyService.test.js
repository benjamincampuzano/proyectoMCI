/**
 * Tests del módulo: Enviar (jerarquía)
 * Cubre: server/services/hierarchyService.js
 *
 * Verifica las reglas de negocio de la jerarquía de usuarios:
 * - validateRoleCoherence (función pura)
 * - createsHierarchyCycle (con Prisma mockeado)
 * - countLeadersForRole, getUserSpouse
 * - assignHierarchy (flujo completo)
 */

import { vi, describe, test, expect, beforeEach } from 'vitest';
import { nativeMock, nativeRequire } from '../../helpers/nativeMock.js';

// Mock del cliente Prisma con la superficie usada por hierarchyService.
// NOTA: hierarchyService.js es CJS y usa `require` nativo, que `vi.mock` no
// intercepta; el stub se inyecta en `require.cache` antes de cargarlo.
const mockQueryRaw = vi.fn();
const mockCount = vi.fn();
const mockFindFirst = vi.fn();
const mockFindUnique = vi.fn();
const mockCreate = vi.fn();

nativeMock(import.meta.url, '../../../../../server/utils/database.js', {
  $queryRaw: (...args) => mockQueryRaw(...args),
  userHierarchy: {
    count: (...args) => mockCount(...args),
    findFirst: (...args) => mockFindFirst(...args),
    create: (...args) => mockCreate(...args),
  },
  user: {
    findUnique: (...args) => mockFindUnique(...args),
  },
});

const {
  createsHierarchyCycle,
  countLeadersForRole,
  validateRoleCoherence,
  assignHierarchy,
  getUserSpouse,
} = nativeRequire(import.meta.url, '../../../../../server/services/hierarchyService.js');

beforeEach(() => {
  mockQueryRaw.mockReset();
  mockCount.mockReset();
  mockFindFirst.mockReset();
  mockFindUnique.mockReset();
  mockCreate.mockReset();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('Módulo: Enviar — Jerarquía (server/service)', () => {
  describe('validateRoleCoherence (función pura)', () => {
    test('rechaza que un DISCIPULO lidere a un PASTOR o LIDER_DOCE', () => {
      expect(validateRoleCoherence('DISCIPULO', 'PASTOR')).toBe(false);
      expect(validateRoleCoherence('DISCIPULO', 'LIDER_DOCE')).toBe(false);
    });

    test('permite combinaciones coherentes', () => {
      expect(validateRoleCoherence('ADMIN', 'DISCIPULO')).toBe(true);
      expect(validateRoleCoherence('LIDER_DOCE', 'LIDER_CELULA')).toBe(true);
      expect(validateRoleCoherence('PASTOR', 'DISCIPULO')).toBe(true);
    });
  });

  describe('createsHierarchyCycle', () => {
    test('devuelve true si parentId === childId', async () => {
      expect(await createsHierarchyCycle(5, 5)).toBe(true);
      expect(mockQueryRaw).not.toHaveBeenCalled();
    });

    test('devuelve true si el childId aparece como ancestro del parentId', async () => {
      mockQueryRaw.mockResolvedValueOnce([{ parentId: 7 }, { parentId: 8 }]);
      expect(await createsHierarchyCycle(5, 7)).toBe(true);
    });

    test('devuelve false si el childId no es ancestro', async () => {
      mockQueryRaw.mockResolvedValueOnce([{ parentId: 9 }, { parentId: 10 }]);
      expect(await createsHierarchyCycle(5, 7)).toBe(false);
    });

    test('maneja IDs string (BigInt-ish) convirtiéndolos a Number', async () => {
      mockQueryRaw.mockResolvedValueOnce([{ parentId: '7' }]);
      expect(await createsHierarchyCycle(5, '7')).toBe(true);
    });

    test('re-lanza error si la query falla', async () => {
      mockQueryRaw.mockRejectedValueOnce(new Error('SQL fail'));
      await expect(createsHierarchyCycle(1, 2)).rejects.toThrow('Error validating hierarchy structure');
    });
  });

  describe('countLeadersForRole', () => {
    test('consulta userHierarchy.count con los filtros correctos', async () => {
      mockCount.mockResolvedValueOnce(1);
      const result = await countLeadersForRole(5, 'LIDER_DOCE');
      expect(result).toBe(1);
      expect(mockCount).toHaveBeenCalledWith({
        where: { childId: 5, role: 'LIDER_DOCE' },
      });
    });
  });

  describe('assignHierarchy', () => {
    test('lanza error si hay ciclo', async () => {
      mockQueryRaw.mockResolvedValueOnce([{ parentId: 10 }]); // childId es ancestro de parentId: ciclo
      await expect(
        assignHierarchy({ parentId: 5, childId: 10, role: 'LIDER_DOCE' })
      ).rejects.toThrow(/ciclo/);
    });

    test('devuelve el registro existente si ya estaba asignado', async () => {
      mockQueryRaw.mockResolvedValueOnce([]); // sin ciclo
      mockFindFirst.mockResolvedValueOnce({ id: 99, parentId: 5, childId: 10, role: 'DISCIPULO' });
      const result = await assignHierarchy({ parentId: 5, childId: 10, role: 'DISCIPULO' });
      expect(result).toEqual({ id: 99, parentId: 5, childId: 10, role: 'DISCIPULO' });
      expect(mockCreate).not.toHaveBeenCalled();
    });

    test('lanza error si el usuario ya tiene 2 líderes para el rol', async () => {
      mockQueryRaw.mockResolvedValueOnce([]);
      mockFindFirst.mockResolvedValueOnce(null); // no existe aún
      mockCount.mockResolvedValueOnce(2);
      await expect(
        assignHierarchy({ parentId: 5, childId: 10, role: 'DISCIPULO' })
      ).rejects.toThrow(/máximo de 2 líderes/);
    });

    test('lanza error si parent o child no existen', async () => {
      mockQueryRaw.mockResolvedValueOnce([]);
      mockFindFirst.mockResolvedValueOnce(null);
      mockCount.mockResolvedValueOnce(0);
      mockFindUnique
        .mockResolvedValueOnce(null) // parent null
        .mockResolvedValueOnce({ roles: [{ role: { name: 'DISCIPULO' } }] });
      await expect(
        assignHierarchy({ parentId: 5, childId: 10, role: 'DISCIPULO' })
      ).rejects.toThrow(/Usuario no encontrado/);
    });

    test('crea el registro si pasa todas las validaciones', async () => {
      mockQueryRaw.mockResolvedValueOnce([]); // sin ciclo
      mockFindFirst.mockResolvedValueOnce(null); // no existe aún
      mockCount.mockResolvedValueOnce(0); // < 2 líderes
      mockFindUnique
        .mockResolvedValueOnce({ roles: [{ role: { name: 'ADMIN' } }] })
        .mockResolvedValueOnce({ roles: [{ role: { name: 'DISCIPULO' } }] });
      mockCreate.mockResolvedValueOnce({ id: 1, parentId: 5, childId: 10, role: 'DISCIPULO' });

      const result = await assignHierarchy({ parentId: 5, childId: 10, role: 'DISCIPULO' });
      expect(result.id).toBe(1);
      expect(mockCreate).toHaveBeenCalledWith({
        data: { parentId: 5, childId: 10, role: 'DISCIPULO' },
      });
    });
  });

  describe('getUserSpouse', () => {
    test('devuelve spouse cuando existe', async () => {
      mockFindUnique.mockResolvedValueOnce({
        spouse: { id: 2, profile: { fullName: 'Ana' } },
        spouseOf: null,
      });
      const spouse = await getUserSpouse(1);
      expect(spouse).toEqual({ id: 2, profile: { fullName: 'Ana' } });
    });

    test('devuelve spouseOf cuando spouse es null', async () => {
      mockFindUnique.mockResolvedValueOnce({
        spouse: null,
        spouseOf: { id: 3, profile: { fullName: 'Carlos' } },
      });
      expect(await getUserSpouse(1)).toEqual({ id: 3, profile: { fullName: 'Carlos' } });
    });

    test('devuelve null si el usuario no existe', async () => {
      mockFindUnique.mockResolvedValueOnce(null);
      expect(await getUserSpouse(999)).toBeNull();
    });
  });
});