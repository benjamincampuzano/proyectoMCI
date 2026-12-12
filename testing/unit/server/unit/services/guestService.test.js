/**
 * Tests del módulo: Ganar — Servicio
 * Cubre: server/services/guestService.js
 */

import {
    GUEST_STATUS,
    canTransitionTo,
    deriveStatus,
    getValidTransitions,
    isContactable,
} from '@server-services/guestService.js';

describe('Módulo: Ganar — Servicio (server)', () => {
    describe('GUEST_STATUS', () => {
        test('define los 5 estados', () => {
            expect(GUEST_STATUS.NUEVO).toBe('NUEVO');
            expect(GUEST_STATUS.CONTACTADO).toBe('CONTACTADO');
            expect(GUEST_STATUS.CONSOLIDADO).toBe('CONSOLIDADO');
            expect(GUEST_STATUS.GANADO).toBe('GANADO');
            expect(GUEST_STATUS.INACTIVO).toBe('INACTIVO');
        });
    });

    describe('canTransitionTo', () => {
        test('permite avance secuencial', () => {
            expect(canTransitionTo('NUEVO', 'CONTACTADO')).toBe(true);
            expect(canTransitionTo('CONTACTADO', 'CONSOLIDADO')).toBe(true);
            expect(canTransitionTo('CONSOLIDADO', 'GANADO')).toBe(true);
        });

        test('permite quedarse en el mismo estado', () => {
            expect(canTransitionTo('CONTACTADO', 'CONTACTADO')).toBe(true);
        });

        test('NO permite retroceder', () => {
            expect(canTransitionTo('GANADO', 'CONTACTADO')).toBe(false);
            expect(canTransitionTo('CONSOLIDADO', 'NUEVO')).toBe(false);
        });

        test('INACTIVO es terminal', () => {
            expect(canTransitionTo('INACTIVO', 'NUEVO')).toBe(false);
            expect(canTransitionTo('INACTIVO', 'CONTACTADO')).toBe(false);
        });

        test('cualquier estado activo puede pasar a INACTIVO', () => {
            expect(canTransitionTo('NUEVO', 'INACTIVO')).toBe(true);
            expect(canTransitionTo('GANADO', 'INACTIVO')).toBe(true);
        });

        test('rechaza entradas inválidas', () => {
            expect(canTransitionTo(null, 'NUEVO')).toBe(false);
            expect(canTransitionTo('NUEVO', null)).toBe(false);
            expect(canTransitionTo('INVALIDO', 'NUEVO')).toBe(false);
        });
    });

    describe('deriveStatus', () => {
        test('sin flags → NUEVO', () => {
            expect(deriveStatus({})).toBe('NUEVO');
        });

        test('solo llamado → CONTACTADO', () => {
            expect(deriveStatus({ called: true })).toBe('CONTACTADO');
        });

        test('llamado + visitado → CONSOLIDADO', () => {
            expect(deriveStatus({ called: true, visited: true })).toBe('CONSOLIDADO');
        });

        test('todos → GANADO', () => {
            expect(deriveStatus({ called: true, visited: true, consolidated: true })).toBe('GANADO');
        });
    });

    describe('getValidTransitions', () => {
        test('desde NUEVO: CONTACTADO, CONSOLIDADO, GANADO, INACTIVO', () => {
            const transitions = getValidTransitions('NUEVO');
            expect(transitions).toContain('CONTACTADO');
            expect(transitions).toContain('CONSOLIDADO');
            expect(transitions).toContain('GANADO');
            expect(transitions).toContain('INACTIVO');
        });

        test('desde INACTIVO: ninguna transición', () => {
            expect(getValidTransitions('INACTIVO')).toEqual([]);
        });

        test('estado desconocido: solo permite INACTIVO', () => {
            expect(getValidTransitions('XYZ')).toEqual(['INACTIVO']);
        });
    });

    describe('isContactable', () => {
        test('true si no está INACTIVO', () => {
            expect(isContactable({ status: 'NUEVO' })).toBe(true);
            expect(isContactable({ status: 'CONTACTADO' })).toBe(true);
            expect(isContactable({ status: 'GANADO' })).toBe(true);
        });

        test('false si está INACTIVO', () => {
            expect(isContactable({ status: 'INACTIVO' })).toBe(false);
        });

        test('false si el guest es null', () => {
            expect(isContactable(null)).toBe(false);
        });
    });
});