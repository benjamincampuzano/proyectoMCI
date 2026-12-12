/**
 * Tests del módulo: Enviar / Consolidar (jerarquía visual)
 * Cubre: client/src/utils/permissions.js
 *
 * Helpers que controlan qué puede hacer un usuario en el árbol jerárquico:
 * - isSelfOrPartner: el nodo es del usuario o su pareja
 * - canAddToNode / canRemoveFromNode: reglas por rol
 * - canManageAssignments: ¿puede gestionar asignaciones?
 */

import { describe, test, expect } from 'vitest';
import {
  isSelfOrPartner,
  isAncestorOrSelfPartner,
  canAddToNode,
  canRemoveFromNode,
  canManageAssignments,
} from '@client-src/utils/permissions.js';

describe('Módulo: Enviar — Permisos sobre el árbol (client)', () => {
  describe('isSelfOrPartner', () => {
    test('devuelve true si el usuario está en partners', () => {
      const node = { partners: [{ id: 1 }, { id: 2 }] };
      expect(isSelfOrPartner(node, 1)).toBe(true);
      expect(isSelfOrPartner(node, 2)).toBe(true);
    });

    test('devuelve false si el usuario NO está', () => {
      const node = { partners: [{ id: 1 }] };
      expect(isSelfOrPartner(node, 99)).toBe(false);
    });

    test('maneja entradas inválidas', () => {
      expect(isSelfOrPartner(null, 1)).toBe(false);
      expect(isSelfOrPartner({}, 1)).toBe(false);
      expect(isSelfOrPartner({ partners: [{ id: 1 }] }, null)).toBe(false);
      expect(isSelfOrPartner({ partners: null }, 1)).toBe(false);
    });
  });

  describe('isAncestorOrSelfPartner', () => {
    test('devuelve true si el usuario es el nodo o pareja', () => {
      const node = { partners: [{ id: 5 }] };
      expect(isAncestorOrSelfPartner([], node, 5)).toBe(true);
    });

    test('devuelve true si el usuario es pareja de algún ancestro', () => {
      const node = { partners: [{ id: 5 }] };
      const ancestors = [{ partners: [{ id: 5 }] }];
      expect(isAncestorOrSelfPartner(ancestors, node, 5)).toBe(true);
    });

    test('devuelve false si nada coincide', () => {
      const node = { partners: [{ id: 5 }] };
      expect(isAncestorOrSelfPartner([{ partners: [{ id: 6 }] }], node, 99)).toBe(false);
    });
  });

  describe('canAddToNode', () => {
    test('ADMIN siempre puede agregar', () => {
      const node = { partners: [{ id: 1 }] };
      expect(canAddToNode({ node, currentUser: { id: 99, roles: ['ADMIN'] } })).toBe(true);
    });

    test('LIDER_DOCE/LIDER_CELULA solo si es ancestro/pareja/self', () => {
      const node = { partners: [{ id: 5 }] };
      // LIDER_DOCE, mismo nodo
      expect(canAddToNode({
        node,
        currentUser: { id: 5, roles: ['LIDER_DOCE'] },
      })).toBe(true);
      // LIDER_DOCE, ancestro
      expect(canAddToNode({
        node,
        ancestors: [{ partners: [{ id: 7 }] }],
        currentUser: { id: 7, roles: ['LIDER_CELULA'] },
      })).toBe(true);
      // LIDER_DOCE, sin parentesco
      expect(canAddToNode({
        node,
        ancestors: [{ partners: [{ id: 8 }] }],
        currentUser: { id: 99, roles: ['LIDER_DOCE'] },
      })).toBe(false);
    });

    test('otros roles nunca pueden agregar', () => {
      const node = { partners: [{ id: 1 }] };
      expect(canAddToNode({ node, currentUser: { id: 1, roles: ['DISCIPULO'] } })).toBe(false);
    });

    test('maneja currentUser null o sin roles', () => {
      const node = { partners: [{ id: 1 }] };
      expect(canAddToNode({ node, currentUser: null })).toBe(false);
      expect(canAddToNode({ node, currentUser: {} })).toBe(false);
    });
  });

  describe('canRemoveFromNode', () => {
    test('nunca permite eliminar en nivel 0 (raíz)', () => {
      const node = { partners: [{ id: 1 }] };
      expect(canRemoveFromNode({
        node, level: 0, currentUser: { id: 99, roles: ['ADMIN'] },
      })).toBe(false);
    });

    test('ADMIN puede eliminar a partir del nivel 1', () => {
      const node = { partners: [{ id: 1 }] };
      expect(canRemoveFromNode({
        node, level: 1, currentUser: { id: 99, roles: ['ADMIN'] },
      })).toBe(true);
    });

    test('LIDER_DOCE/LIDER_CELULA pueden eliminar si son ancestro/pareja', () => {
      const node = { partners: [{ id: 5 }] };
      expect(canRemoveFromNode({
        node, level: 1, currentUser: { id: 5, roles: ['LIDER_DOCE'] },
      })).toBe(true);
    });
  });

  describe('canManageAssignments', () => {
    test('true para ADMIN, PASTOR, LIDER_DOCE, LIDER_CELULA', () => {
      expect(canManageAssignments({ roles: ['ADMIN'] })).toBe(true);
      expect(canManageAssignments({ roles: ['PASTOR'] })).toBe(true);
      expect(canManageAssignments({ roles: ['LIDER_DOCE'] })).toBe(true);
      expect(canManageAssignments({ roles: ['LIDER_CELULA'] })).toBe(true);
    });

    test('false para DISCIPULO y otros', () => {
      expect(canManageAssignments({ roles: ['DISCIPULO'] })).toBe(false);
      expect(canManageAssignments({ roles: [] })).toBe(false);
    });

    test('false para currentUser null', () => {
      expect(canManageAssignments(null)).toBe(false);
      expect(canManageAssignments(undefined)).toBe(false);
    });
  });
});