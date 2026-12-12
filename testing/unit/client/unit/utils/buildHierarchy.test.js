/**
 * Tests del módulo: Enviar (jerarquía visual)
 * Cubre: client/src/utils/buildHierarchy.js
 *
 * Verifica buildCustomHierarchy: adapta la vista del árbol según el rol
 * del usuario actual (ADMIN ve todo, DISCIPULO ve su pastor y líder).
 */

import { describe, test, expect } from 'vitest';
import { buildCustomHierarchy, getRootNodeForRole } from '@client-src/utils/buildHierarchy.js';
import { ROLES } from '@client-src/constants/roles.js';

// Estructura de red de prueba
const sampleNetwork = {
  id: 1,
  partners: [{ id: 1, roles: ['ADMIN'] }],
  pastores: [{ id: 100, name: 'Pastor Juan' }],
  lideresDoce: [{ id: 200, name: 'Líder12 Pedro' }],
  disciples: [
    {
      id: 10,
      partners: [{ id: 10, roles: ['PASTOR'] }],
      disciples: [
        {
          id: 20,
          partners: [{ id: 20, roles: ['LIDER_DOCE'] }],
          disciples: [
            {
              id: 30,
              partners: [{ id: 30, roles: ['LIDER_CELULA'] }],
              disciples: [
                {
                  id: 40,
                  partners: [{ id: 40, roles: ['DISCIPULO'] }],
                  disciples: [],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

describe('Módulo: Enviar — buildCustomHierarchy (client)', () => {
  test('devuelve null si falta network o currentUser', () => {
    expect(buildCustomHierarchy(null, {})).toBeNull();
    expect(buildCustomHierarchy({}, null)).toBeNull();
  });

  test('ADMIN recibe la red completa sin filtrar', () => {
    const result = buildCustomHierarchy(sampleNetwork, { id: 1, roles: ['ADMIN'] });
    expect(result).toBe(sampleNetwork);
  });

  test('PASTOR recibe el subárbol donde está', () => {
    const result = buildCustomHierarchy(sampleNetwork, { id: 10, roles: ['PASTOR'] });
    // El pastor ve su nodo y descendientes (id 20 → 30 → 40)
    expect(result.partners[0].id).toBe(10);
  });

  test('LIDER_DOCE recibe su nodo + pastor + discípulos', () => {
    const result = buildCustomHierarchy(sampleNetwork, { id: 20, roles: ['LIDER_DOCE'] });
    expect(result.partners[0].id).toBe(20);
    // El primer discípulo de su "raíz custom" debe ser el pastor
    expect(result.disciples[0].id).toBe(100);
  });

  test('LIDER_CELULA recibe su nodo + pastor + líder de 12 + discípulos', () => {
    const result = buildCustomHierarchy(sampleNetwork, { id: 30, roles: ['LIDER_CELULA'] });
    expect(result.partners[0].id).toBe(30);
    expect(result.pastor?.id).toBe(100);
    expect(result.liderDoce?.id).toBe(200);
    expect(result.disciples[0].partners[0].id).toBe(40);
  });

  test('DISCIPULO recibe su nodo + pastor + líder de 12 + líder de célula', () => {
    const result = buildCustomHierarchy(sampleNetwork, { id: 40, roles: ['DISCIPULO'] });
    expect(result.partners[0].id).toBe(40);
    expect(result.pastor?.id).toBe(100);
    expect(result.liderDoce?.id).toBe(200);
    expect(result.disciples).toEqual([]);
  });

  test('usuario no encontrado en la red: devuelve la red entera (fallback)', () => {
    const result = buildCustomHierarchy(sampleNetwork, { id: 999, roles: ['DISCIPULO'] });
    expect(result).toBe(sampleNetwork);
  });

  test('rol desconocido devuelve la red entera', () => {
    const result = buildCustomHierarchy(sampleNetwork, { id: 10, roles: ['UNKNOWN'] });
    expect(result).toBe(sampleNetwork);
  });
});

describe('getRootNodeForRole', () => {
  test('envuelve buildCustomHierarchy con fallback a network', () => {
    expect(getRootNodeForRole(sampleNetwork, { id: 999, roles: ['DISCIPULO'] })).toBe(sampleNetwork);
  });

  test('devuelve null si buildCustomHierarchy devuelve null', () => {
    expect(getRootNodeForRole(null, null)).toBeNull();
  });
});
