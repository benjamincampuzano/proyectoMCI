/**
 * Tests del módulo: Encuentros — Validadores
 * Cubre: client/src/utils/encuentroValidators.js
 */

import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import {
    ENCUENTRO_MODALIDADES,
    validateEncuentroRegistration,
    isEncuentroDateValid,
} from '@client-src/utils/encuentroValidators.js';

describe('Módulo: Encuentros — Validadores (client)', () => {
    describe('ENCUENTRO_MODALIDADES', () => {
        test('define las modalidades válidas', () => {
            expect(ENCUENTRO_MODALIDADES).toContain('PRESENCIAL');
            expect(ENCUENTRO_MODALIDADES).toContain('VIRTUAL');
            expect(ENCUENTRO_MODALIDADES).toContain('MIXTA');
        });
    });

    describe('validateEncuentroRegistration', () => {
        const validData = () => ({
            fullName: 'María López',
            email: 'maria@example.com',
            phone: '+57 300 1234567',
            modalidad: 'PRESENCIAL',
        });

        test('acepta datos válidos completos', () => {
            const r = validateEncuentroRegistration(validData());
            expect(r.valid).toBe(true);
            expect(r.errors).toEqual([]);
        });

        test('modalidad es opcional pero si se da debe ser válida', () => {
            const r = validateEncuentroRegistration({ ...validData(), modalidad: 'OTRA' });
            expect(r.valid).toBe(false);
            expect(r.errors.some((e) => /modalidad/.test(e))).toBe(true);
        });

        test('acepta modalidad vacía (es opcional)', () => {
            const r = validateEncuentroRegistration({ ...validData(), modalidad: '' });
            expect(r.valid).toBe(true);
        });

        test('rechaza email inválido', () => {
            const r = validateEncuentroRegistration({ ...validData(), email: 'no-es-email' });
            expect(r.valid).toBe(false);
        });

        test('rechaza teléfono inválido', () => {
            const r = validateEncuentroRegistration({ ...validData(), phone: 'abc' });
            expect(r.valid).toBe(false);
        });

        test('rechaza edad fuera de rango', () => {
            const r = validateEncuentroRegistration({ ...validData(), age: 200 });
            expect(r.valid).toBe(false);
        });

        test('modalidad se normaliza a mayúsculas', () => {
            const r = validateEncuentroRegistration({ ...validData(), modalidad: 'virtual' });
            expect(r.valid).toBe(true);
        });
    });

    describe('isEncuentroDateValid', () => {
        beforeEach(() => {
            vi.useFakeTimers();
            vi.setSystemTime(new Date('2026-06-15T12:00:00Z'));
        });

        afterEach(() => {
            vi.useRealTimers();
        });

        test('true para fecha futura', () => {
            expect(isEncuentroDateValid('2026-07-01')).toBe(true);
        });

        test('true para fecha igual a ahora', () => {
            expect(isEncuentroDateValid('2026-06-15T12:00:00Z')).toBe(true);
        });

        test('false para fecha pasada', () => {
            expect(isEncuentroDateValid('2026-01-01')).toBe(false);
        });

        test('false para string vacío o inválido', () => {
            expect(isEncuentroDateValid('')).toBe(false);
            expect(isEncuentroDateValid(null)).toBe(false);
            expect(isEncuentroDateValid('no-fecha')).toBe(false);
        });
    });
});
