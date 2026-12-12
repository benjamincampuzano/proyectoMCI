/**
 * Tests del módulo: Auth / Usuarios — Helpers de useUserManagement
 * Cubre: client/src/utils/userHelpers.js
 *
 * Helpers puros extraídos de useUserManagement.js para poder testearlos
 * sin tener que mockear todo el ciclo de vida del hook (api, AuthContext,
 * ExcelJS, BroadcastChannel, etc).
 */

import { describe, test, expect, vi } from 'vitest';
import {
    calculateAge,
    getPrimaryRole,
    canEditUser,
    canCreateUsers,
    getAssignableRoles,
    categorizeError,
} from '@client-src/utils/userHelpers.js';

describe('Módulo: Usuarios — Helpers de useUserManagement (client)', () => {
    describe('calculateAge', () => {
        test('calcula la edad correctamente', () => {
            const today = new Date();
            const birth = new Date(today.getFullYear() - 30, today.getMonth(), today.getDate());
            expect(calculateAge(birth.toISOString())).toBe(30);
        });

        test('devuelve null para entrada vacía', () => {
            expect(calculateAge(null)).toBeNull();
            expect(calculateAge('')).toBeNull();
        });

        test('devuelve null para fecha inválida', () => {
            expect(calculateAge('no-fecha')).toBeNull();
        });

        test('ajusta si aún no cumplió este año', () => {
            const today = new Date();
            const tomorrowBirthday = new Date(today.getFullYear() - 25, today.getMonth(), today.getDate() + 1);
            // Si cumple mañana, hoy tiene 24 (no 25)
            const age = calculateAge(tomorrowBirthday.toISOString());
            expect(age).toBe(24);
        });
    });

    describe('getPrimaryRole', () => {
        test('encuentra el primer rol conocido', () => {
            expect(getPrimaryRole(['DISCIPULO', 'LIDER_DOCE'])).toBe('DISCIPULO');
            expect(getPrimaryRole(['LIDER_CELULA', 'PASTOR'])).toBe('LIDER_CELULA');
        });

        test('devuelve SIN_ROL si no hay roles conocidos', () => {
            expect(getPrimaryRole(['OTRO'])).toBe('SIN_ROL');
            expect(getPrimaryRole([])).toBe('SIN_ROL');
            expect(getPrimaryRole(null)).toBe('SIN_ROL');
        });
    });

    describe('canEditUser', () => {
        test('true para ADMIN, PASTOR, LIDER_DOCE', () => {
            expect(canEditUser({ roles: ['ADMIN'] })).toBe(true);
            expect(canEditUser({ roles: ['PASTOR'] })).toBe(true);
            expect(canEditUser({ roles: ['LIDER_DOCE'] })).toBe(true);
        });

        test('false para DISCIPULO, LIDER_CELULA', () => {
            expect(canEditUser({ roles: ['DISCIPULO'] })).toBe(false);
            expect(canEditUser({ roles: ['LIDER_CELULA'] })).toBe(false);
        });

        test('acepta role singular (compatibilidad legacy)', () => {
            expect(canEditUser({ role: 'ADMIN' })).toBe(true);
            expect(canEditUser({ role: 'DISCIPULO' })).toBe(false);
        });

        test('false para usuario null', () => {
            expect(canEditUser(null)).toBe(false);
            expect(canEditUser({})).toBe(false);
        });
    });

    describe('canCreateUsers', () => {
        test('true solo para ADMIN y LIDER_DOCE', () => {
            expect(canCreateUsers({ roles: ['ADMIN'] })).toBe(true);
            expect(canCreateUsers({ roles: ['LIDER_DOCE'] })).toBe(true);
            expect(canCreateUsers({ roles: ['PASTOR'] })).toBe(false);
            expect(canCreateUsers({ roles: ['LIDER_CELULA'] })).toBe(false);
            expect(canCreateUsers({ roles: ['DISCIPULO'] })).toBe(false);
        });
    });

    describe('getAssignableRoles', () => {
        test('ADMIN puede asignar todos los roles', () => {
            expect(getAssignableRoles({ roles: ['ADMIN'] })).toContain('ADMIN');
            expect(getAssignableRoles({ roles: ['ADMIN'] })).toContain('PASTOR');
        });

        test('PASTOR no puede asignar ADMIN', () => {
            const roles = getAssignableRoles({ roles: ['PASTOR'] });
            expect(roles).not.toContain('ADMIN');
            expect(roles).toContain('PASTOR');
        });

        test('DISCIPULO solo puede asignar DISCIPULO/LIDER_CELULA', () => {
            const roles = getAssignableRoles({ roles: ['DISCIPULO'] });
            expect(roles).toEqual(['DISCIPULO', 'LIDER_CELULA']);
        });

        test('devuelve [] para usuario null o sin roles', () => {
            expect(getAssignableRoles(null)).toEqual([]);
            expect(getAssignableRoles({})).toEqual([]);
        });
    });

    describe('categorizeError', () => {
        test('detecta error de email', () => {
            const r = categorizeError('El correo electrónico ya existe');
            expect(r.type).toBe('email');
            expect(r.title).toMatch(/Correo/);
        });

        test('detecta error de teléfono', () => {
            const r = categorizeError('El teléfono es inválido');
            expect(r.type).toBe('phone');
        });

        test('detecta error de documento', () => {
            const r = categorizeError('El documento ya está registrado');
            expect(r.type).toBe('document');
        });

        test('detecta error de contraseña', () => {
            const r = categorizeError('La contraseña no cumple los requisitos');
            expect(r.type).toBe('password');
        });

        test('detecta error de permisos', () => {
            const r = categorizeError('Unauthorized access');
            expect(r.type).toBe('permission');
        });

        test('detecta error de servidor', () => {
            const r = categorizeError('Error interno del servidor');
            expect(r.type).toBe('server');
        });

        test('fallback a error genérico', () => {
            const r = categorizeError('Algo raro pasó');
            expect(r.type).toBe('error');
            expect(r.title).toBe('Error');
        });

        test('maneja undefined/null', () => {
            expect(categorizeError(null).type).toBe('error');
            expect(categorizeError(undefined).type).toBe('error');
        });
    });
});
