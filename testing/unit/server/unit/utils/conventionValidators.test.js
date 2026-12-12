/**
 * Tests del módulo: Convenciones — Validadores (server)
 * Cubre: server/utils/conventionValidators.js
 */

import {
    validateConventionRegistration,
    validatePaymentAmount,
    validateConventionDates,
} from '@server-utils/conventionValidators.js';

describe('Módulo: Convenciones — Validadores (server)', () => {
    describe('validateConventionRegistration', () => {
        const validData = () => ({
            fullName: 'Juan Pérez',
            email: 'juan@example.com',
            phone: '+57 300 1234567',
        });

        test('acepta datos válidos', () => {
            const r = validateConventionRegistration(validData());
            expect(r.valid).toBe(true);
            expect(r.errors).toEqual([]);
        });

        test('rechaza falta de campos con estructura por campo', () => {
            const r = validateConventionRegistration({});
            expect(r.valid).toBe(false);
            expect(r.errors.length).toBeGreaterThan(0);
            expect(r.errors[0]).toHaveProperty('field');
            expect(r.errors[0]).toHaveProperty('message');
        });

        test('rechaza email inválido', () => {
            const r = validateConventionRegistration({ ...validData(), email: 'malo' });
            expect(r.valid).toBe(false);
            expect(r.errors.some((e) => e.field === 'email')).toBe(true);
        });

        test('rechaza teléfono inválido', () => {
            const r = validateConventionRegistration({ ...validData(), phone: 'abc' });
            expect(r.valid).toBe(false);
            expect(r.errors.some((e) => e.field === 'phone')).toBe(true);
        });
    });

    describe('validatePaymentAmount', () => {
        test('acepta números positivos', () => {
            expect(validatePaymentAmount(50000)).toEqual({ valid: true, amount: 50000 });
        });

        test('rechaza negativos', () => {
            const r = validatePaymentAmount(-100);
            expect(r.valid).toBe(false);
        });

        test('rechaza NaN', () => {
            const r = validatePaymentAmount('abc');
            expect(r.valid).toBe(false);
        });

        test('rechaza montos demasiado altos', () => {
            const r = validatePaymentAmount(100_000_000);
            expect(r.valid).toBe(false);
            expect(r.message).toMatch(/máximo/);
        });

        test('acepta strings numéricos', () => {
            expect(validatePaymentAmount('5000')).toEqual({ valid: true, amount: 5000 });
        });
    });

    describe('validateConventionDates', () => {
        test('acepta fechas válidas', () => {
            expect(validateConventionDates('2026-06-01', '2026-06-05').valid).toBe(true);
        });

        test('rechaza inicio > fin', () => {
            const r = validateConventionDates('2026-06-10', '2026-06-05');
            expect(r.valid).toBe(false);
        });

        test('rechaza fechas inválidas', () => {
            expect(validateConventionDates('no-fecha', 'tampoco').valid).toBe(false);
        });

        test('rechaza fechas vacías', () => {
            expect(validateConventionDates('', '').valid).toBe(false);
        });
    });
});