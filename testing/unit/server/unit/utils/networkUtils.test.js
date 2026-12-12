/**
 * Tests del módulo: Enviar / Consolidar (jerarquía de red)
 * Cubre: server/utils/networkUtils.js
 *
 * Verifica los helpers de navegación del árbol jerárquico:
 * - getUserNetwork: descendientes
 * - getUserAncestors: ancestros
 * - getLiderDoceName: nombre del líder de 12 directo (o fallback PASTOR)
 * - checkCycle: detección de ciclos
 *
 * Mockeamos Prisma para no tocar la base de datos.
 */

import { vi, describe, test, expect, beforeEach } from 'vitest';
import { nativeMock, nativeRequire } from '../../helpers/nativeMock.js';

// Mock del cliente Prisma. Definimos funciones mockeables.
// NOTA: networkUtils.js es CJS y usa `require` nativo, que `vi.mock` no
// intercepta; el stub se inyecta en `require.cache` antes de cargarlo.
const mockQueryRaw = vi.fn();
const mockFindFirst = vi.fn();

nativeMock(import.meta.url, '../../../../../server/utils/database.js', {
  $queryRaw: (...args) => mockQueryRaw(...args),
  userHierarchy: { findFirst: (...args) => mockFindFirst(...args) },
});

const {
  getUserNetwork,
  getUserAncestors,
  getLiderDoceName,
  checkCycle,
} = nativeRequire(import.meta.url, '../../../../../server/utils/networkUtils.js');

describe('Módulo: Enviar — Utilidades de red/jerarquía (server)', () => {
  beforeEach(() => {
    mockQueryRaw.mockReset();
    mockFindFirst.mockReset();
    // Silenciar console.error durante tests
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  describe('getUserNetwork (descendientes)', () => {
    test('parsea el leaderId a entero', async () => {
      mockQueryRaw.mockResolvedValueOnce([{ childId: '5' }, { childId: '6' }]);
      const result = await getUserNetwork('1');
      expect(result).toEqual([5, 6]);
      expect(mockQueryRaw).toHaveBeenCalledTimes(1);
    });

    test('devuelve [] si leaderId no es numérico', async () => {
      expect(await getUserNetwork('abc')).toEqual([]);
      expect(mockQueryRaw).not.toHaveBeenCalled();
    });

    test('devuelve [] si la query falla', async () => {
      mockQueryRaw.mockRejectedValueOnce(new Error('DB error'));
      expect(await getUserNetwork(1)).toEqual([]);
    });

    test('mapea los IDs a números', async () => {
      mockQueryRaw.mockResolvedValueOnce([{ childId: '10' }, { childId: '20' }]);
      const result = await getUserNetwork(1);
      for (const id of result) {
        expect(typeof id).toBe('number');
      }
    });
  });

  describe('getUserAncestors', () => {
    test('parsea el userId a entero', async () => {
      mockQueryRaw.mockResolvedValueOnce([{ parentId: '3' }, { parentId: '7' }]);
      const result = await getUserAncestors('5');
      expect(result).toEqual([3, 7]);
    });

    test('devuelve [] si userId no es numérico', async () => {
      expect(await getUserAncestors(null)).toEqual([]);
      expect(await getUserAncestors('xyz')).toEqual([]);
      expect(mockQueryRaw).not.toHaveBeenCalled();
    });

    test('devuelve [] ante error de DB', async () => {
      mockQueryRaw.mockRejectedValueOnce(new Error('timeout'));
      expect(await getUserAncestors(1)).toEqual([]);
    });
  });

  describe('getLiderDoceName', () => {
    test('devuelve el nombre del LIDER_DOCE cuando existe', async () => {
      mockFindFirst.mockResolvedValueOnce({
        parent: { profile: { fullName: 'Pedro Líder' } },
      });
      const result = await getLiderDoceName(5);
      expect(result).toEqual({ name: 'Pedro Líder' });
      // Solo debe llamarse 1 vez (no fallback)
      expect(mockFindFirst).toHaveBeenCalledTimes(1);
    });

    test('hace fallback a PASTOR si no hay LIDER_DOCE', async () => {
      // 1ra llamada: LIDER_DOCE no devuelve nada
      mockFindFirst.mockResolvedValueOnce(null);
      // 2da llamada: PASTOR sí devuelve
      mockFindFirst.mockResolvedValueOnce({
        parent: { profile: { fullName: 'Pastor Juan' } },
      });
      const result = await getLiderDoceName(5);
      expect(result).toEqual({ name: 'Pastor Juan' });
      expect(mockFindFirst).toHaveBeenCalledTimes(2);
    });

    test('devuelve null si no hay ni LIDER_DOCE ni PASTOR', async () => {
      mockFindFirst.mockResolvedValueOnce(null);
      mockFindFirst.mockResolvedValueOnce(null);
      expect(await getLiderDoceName(5)).toBeNull();
    });

    test('devuelve null ante error de DB', async () => {
      mockFindFirst.mockRejectedValueOnce(new Error('DB down'));
      expect(await getLiderDoceName(5)).toBeNull();
    });
  });

  describe('checkCycle', () => {
    test('devuelve true si el potencial padre está en la red del hijo', async () => {
      // Mockeamos getUserNetwork via $queryRaw
      mockQueryRaw.mockResolvedValueOnce([{ childId: '7' }]);
      expect(await checkCycle(5, '7')).toBe(true);
    });

    test('devuelve false si el potencial padre NO está en la red del hijo', async () => {
      mockQueryRaw.mockResolvedValueOnce([{ childId: '8' }, { childId: '9' }]);
      expect(await checkCycle(5, '7')).toBe(false);
    });
  });
});