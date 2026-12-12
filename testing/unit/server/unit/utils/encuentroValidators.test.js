/**
 * Tests del módulo: Encuentros — Validadores (server)
 * Cubre: server/utils/encuentroValidators.js
 */

import {
    ENCUENTRO_MODALIDADES,
    validateEncuentroRegistration,
    isEncuentroDateValid,
} from '@server-utils/encuentroValidators.js';

describe('Módulo: Encuentros — Validadores (server)', () => {
    describe('validateEncuentroRegistration', () => {
        const validData = () => ({
            fullName: 'María López',
            email: 'maria@example.com',
            phone: '+57 300 1234567',
            modalidad: 'PRESENCIAL',
        });

        test('acepta datos válidos', () => {
            const r = validateEncuentroRegistration(validData());
            expect(r.valid).toBe(true);
        });

        test('rechaza modalidad inválida con error por campo', () => {
            const r = validateEncuentroRegistration({ ...validData(), modalidad: 'OTRA' });
            expect(r.valid).toBe(false);
            expect(r.errors.some((e) => e.field === 'modalidad')).toBe(true);
        });

        test('modalidad vacía es opcional', () => {
            const r = validateEncuentroRegistration({ ...validData(), modalidad: '' });
            expect(r.valid).toBe(true);
        });

        test('rechaza email inválido', () => {
            const r = validateEncuentroRegistration({ ...validData(), email: 'malo' });
            expect(r.valid).toBe(false);
        });

        test('rechaza teléfono inválido', () => {
            const r = validateEncuentroRegistration({ ...validData(), phone: 'abc' });
            expect(r.valid).toBe(false);
        });

        test('modalidad se normaliza a mayúsculas', () => {
            const r = validateEncuentroRegistration({ ...validData(), modalidad: 'virtual' });
            expect(r.valid).toBe(true);
        });
    });

    describe('ENCUENTRO_MODALIDADES', () => {
        test('incluye las tres modalidades esperadas', () => {
            expect(ENCUENTRO_MODALIDADES).toContain('PRESENCIAL');
            expect(ENCUENTRO_MODALIDADES).toContain('VIRTUAL');
            expect(ENCUENTRO_MODALIDADES).toContain('MIXTA');
        });
    });

    describe('isEncuentroDateValid', () => {
        test('true para fecha futura', () => {
            const future = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
            expect(isEncuentroDateValid(future.toISOString())).toBe(true);
        });

        test('false para fecha pasada', () => {
            const past = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
            expect(isEncuentroDateValid(past.toISOString())).toBe(false);
        });

        test('false para entrada vacía o inválida', () => {
            expect(isEncuentroDateValid('')).toBe(false);
            expect(isEncuentroDateValid(null)).toBe(false);
            expect(isEncuentroDateValid('no-fecha')).toBe(false);
        });
    });
});