/**
 * Tests del módulo: Constantes (transversal)
 * Cubre: client/src/constants/roles.js
 *
 * Valida la fuente única de verdad de roles y grupos del sistema.
 */

import { describe, test, expect } from 'vitest';
import {
  ROLES,
  ROLE_GROUPS,
  ROLE_DISPLAY_NAMES,
} from '@client-src/constants/roles.js';

describe('Módulo: Constantes — Roles (client)', () => {
  describe('ROLES', () => {
    test('define los roles esperados', () => {
      expect(ROLES.ADMIN).toBe('ADMIN');
      expect(ROLES.PASTOR).toBe('PASTOR');
      expect(ROLES.LIDER_DOCE).toBe('LIDER_DOCE');
      expect(ROLES.LIDER_CELULA).toBe('LIDER_CELULA');
      expect(ROLES.DISCIPULO).toBe('DISCIPULO');
    });
  });

  describe('ROLE_GROUPS', () => {
    test('ALL_LEADERS incluye a todos los líderes', () => {
      expect(ROLE_GROUPS.ALL_LEADERS).toContain(ROLES.ADMIN);
      expect(ROLE_GROUPS.ALL_LEADERS).toContain(ROLES.PASTOR);
      expect(ROLE_GROUPS.ALL_LEADERS).toContain(ROLES.LIDER_DOCE);
      expect(ROLE_GROUPS.ALL_LEADERS).toContain(ROLES.LIDER_CELULA);
    });

    test('CAN_MANAGE_USERS incluye roles administrativos', () => {
      expect(ROLE_GROUPS.CAN_MANAGE_USERS).toContain(ROLES.ADMIN);
      expect(ROLE_GROUPS.CAN_MANAGE_USERS).toContain(ROLES.PASTOR);
      // NO incluye DISCIPULO ni LIDER_CELULA
      expect(ROLE_GROUPS.CAN_MANAGE_USERS).not.toContain(ROLES.DISCIPULO);
    });

    test('CAN_MANAGE_CELLS incluye hasta líderes de célula', () => {
      expect(ROLE_GROUPS.CAN_MANAGE_CELLS).toContain(ROLES.LIDER_CELULA);
      expect(ROLE_GROUPS.CAN_MANAGE_CELLS).not.toContain(ROLES.DISCIPULO);
    });

    test('CAN_MANAGE_GOALS solo incluye ADMIN y PASTOR', () => {
      expect(ROLE_GROUPS.CAN_MANAGE_GOALS).toEqual([ROLES.ADMIN, ROLES.PASTOR]);
    });
  });

  describe('ROLE_DISPLAY_NAMES', () => {
    test('cada rol tiene un nombre para mostrar', () => {
      for (const rol of Object.values(ROLES)) {
        expect(ROLE_DISPLAY_NAMES[rol]).toBeTruthy();
        expect(typeof ROLE_DISPLAY_NAMES[rol]).toBe('string');
      }
    });

    test('los nombres están en español', () => {
      expect(ROLE_DISPLAY_NAMES[ROLES.ADMIN]).toBe('Administrador');
      expect(ROLE_DISPLAY_NAMES[ROLES.PASTOR]).toBe('Pastor');
      expect(ROLE_DISPLAY_NAMES[ROLES.DISCIPULO]).toBe('Discípulo');
    });
  });

  describe('consistencia interna', () => {
    test('todos los ROLES tienen display name', () => {
      const roleValues = Object.values(ROLES);
      for (const r of roleValues) {
        expect(ROLE_DISPLAY_NAMES[r]).toBeDefined();
      }
    });
  });
});
