/**
 * Tests del módulo: Convenciones — Validadores
 * Cubre: client/src/utils/conventionValidators.js
 */

import { describe, test, expect } from 'vitest';
import {
    validateConventionRegistration,
    validatePaymentAmount,
    validateConventionDates,
} from '@client-src/utils/conventionValidators.js';

describe('Módulo: Convenciones — Validadores (client)', () => {
    describe('validateConventionRegistration', () => {
        const validData = () => ({
            fullName: 'Juan Pérez',
            email: 'juan@example.com',
            phone: '+57 300 1234567',
        });

        test('acepta datos válidos mínimos', () => {
            const r = validateConventionRegistration(validData());
            expect(r.valid).toBe(true);
            expect(r.errors).toEqual([]);
        });

        test('rechaza si falta el nombre', () => {
            const r = validateConventionRegistration({ ...validData(), fullName: '' });
            expect(r.valid).toBe(false);
            expect(r.errors.some((e) => /nombre completo/.test(e))).toBe(true);
        });

        test('rechaza nombre con menos de 3 caracteres', () => {
            const r = validateConventionRegistration({ ...validData(), fullName: 'Jo' });
            expect(r.valid).toBe(false);
            expect(r.errors.some((e) => /3 caracteres/.test(e))).toBe(true);
        });

        test('rechaza email inválido', () => {
            const r = validateConventionRegistration({ ...validData(), email: 'no-es-email' });
            expect(r.valid).toBe(false);
            expect(r.errors.some((e) => /formato válido/.test(e))).toBe(true);
        });

        test('rechaza email vacío', () => {
            const r = validateConventionRegistration({ ...validData(), email: '' });
            expect(r.valid).toBe(false);
            expect(r.errors.some((e) => /correo/.test(e))).toBe(true);
        });

        test('rechaza teléfono inválido', () => {
            const r = validateConventionRegistration({ ...validData(), phone: 'abc' });
            expect(r.valid).toBe(false);
            expect(r.errors.some((e) => /teléfono/.test(e))).toBe(true);
        });

        test('rechaza edad fuera de rango', () => {
            const r = validateConventionRegistration({ ...validData(), age: 200 });
            expect(r.valid).toBe(false);
            expect(r.errors.some((e) => /edad/.test(e))).toBe(true);
        });

        test('rechaza edad negativa', () => {
            const r = validateConventionRegistration({ ...validData(), age: -5 });
            expect(r.valid).toBe(false);
        });

        test('tolera age vacío o null', () => {
            expect(validateConventionRegistration({ ...validData(), age: null }).valid).toBe(true);
            expect(validateConventionRegistration({ ...validData(), age: '' }).valid).toBe(true);
        });

        test('rechaza age no numérico', () => {
            const r = validateConventionRegistration({ ...validData(), age: 'no-es-numero' });
            expect(r.valid).toBe(false);
        });
    });

    describe('validatePaymentAmount', () => {
        test('acepta números positivos', () => {
            const r = validatePaymentAmount(50000);
            expect(r.valid).toBe(true);
            expect(r.amount).toBe(50000);
        });

        test('acepta cero', () => {
            const r = validatePaymentAmount(0);
            expect(r.valid).toBe(true);
            expect(r.amount).toBe(0);
        });

        test('rechaza números negativos', () => {
            const r = validatePaymentAmount(-100);
            expect(r.valid).toBe(false);
            expect(r.message).toMatch(/negativo/);
        });

        test('rechaza NaN', () => {
            const r = validatePaymentAmount('no-numero');
            expect(r.valid).toBe(false);
        });

        test('coerce strings numéricos', () => {
            const r = validatePaymentAmount('5000');
            expect(r.valid).toBe(true);
            expect(r.amount).toBe(5000);
        });
    });

    describe('validateConventionDates', () => {
        test('acepta fechas válidas en orden', () => {
            const r = validateConventionDates('2026-06-01', '2026-06-05');
            expect(r.valid).toBe(true);
        });

        test('acepta fechas iguales', () => {
            const r = validateConventionDates('2026-06-01', '2026-06-01');
            expect(r.valid).toBe(true);
        });

        test('rechaza si inicio es posterior a fin', () => {
            const r = validateConventionDates('2026-06-10', '2026-06-05');
            expect(r.valid).toBe(false);
            expect(r.message).toMatch(/posterior/);
        });

        test('rechaza fechas inválidas', () => {
            const r = validateConventionDates('no-fecha', 'tampoco');
            expect(r.valid).toBe(false);
        });

        test('rechaza fechas vacías', () => {
            const r1 = validateConventionDates('', '2026-06-05');
            const r2 = validateConventionDates('2026-06-01', '');
            const r3 = validateConventionDates(null, undefined);
            expect(r1.valid).toBe(false);
            expect(r2.valid).toBe(false);
            expect(r3.valid).toBe(false);
        });
    });
});
