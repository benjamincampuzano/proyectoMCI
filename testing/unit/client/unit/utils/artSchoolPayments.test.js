/**
 * Tests del módulo: Escuela de Artes — Pagos
 * Cubre: client/src/utils/artSchoolPayments.js
 */

import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import {
    PAYMENT_STATUS,
    applyMultipleClassesDiscount,
    isEnrollmentOverdue,
    calculateBalance,
    getPaymentStatus,
} from '@client-src/utils/artSchoolPayments.js';

describe('Módulo: Escuela de Artes — Pagos (client)', () => {
    describe('applyMultipleClassesDiscount', () => {
        test('sin descuento para 1 clase', () => {
            expect(applyMultipleClassesDiscount(100000, 1)).toBe(100000);
        });

        test('10% descuento para 2 clases', () => {
            expect(applyMultipleClassesDiscount(100000, 2)).toBe(90000);
        });

        test('15% descuento para 3 o más clases', () => {
            expect(applyMultipleClassesDiscount(100000, 3)).toBe(85000);
            expect(applyMultipleClassesDiscount(100000, 5)).toBe(85000);
        });

        test('sin descuento para 0 clases', () => {
            expect(applyMultipleClassesDiscount(100000, 0)).toBe(100000);
        });

        test('maneja precio 0', () => {
            expect(applyMultipleClassesDiscount(0, 2)).toBe(0);
        });

        test('coerce a número', () => {
            expect(applyMultipleClassesDiscount('100000', 2)).toBe(90000);
        });
    });

    describe('isEnrollmentOverdue', () => {
        beforeEach(() => {
            vi.useFakeTimers();
            vi.setSystemTime(new Date('2026-06-15T12:00:00Z'));
        });

        afterEach(() => {
            vi.useRealTimers();
        });

        test('false si aún no inicia la clase', () => {
            const r = isEnrollmentOverdue({
                startDate: '2026-07-01',
                totalPrice: 100000,
                payments: [],
            });
            expect(r).toBe(false);
        });

        test('true si ya inició y hay saldo pendiente', () => {
            const r = isEnrollmentOverdue({
                startDate: '2026-06-01',
                totalPrice: 100000,
                payments: [],
            });
            expect(r).toBe(true);
        });

        test('false si ya inició pero está totalmente pagado', () => {
            const r = isEnrollmentOverdue({
                startDate: '2026-06-01',
                totalPrice: 100000,
                payments: [{ amount: 100000, status: 'CONFIRMADO' }],
            });
            expect(r).toBe(false);
        });

        test('false si startDate no es válida', () => {
            expect(isEnrollmentOverdue({ startDate: 'no-fecha' })).toBe(false);
            expect(isEnrollmentOverdue({ startDate: null })).toBe(false);
        });
    });

    describe('funciones reusadas de Convenciones', () => {
        test('PAYMENT_STATUS expone los mismos valores', () => {
            expect(PAYMENT_STATUS.PAGADO).toBe('PAGADO');
            expect(PAYMENT_STATUS.PENDIENTE).toBe('PENDIENTE');
        });

        test('calculateBalance funciona igual', () => {
            expect(calculateBalance({
                totalPrice: 100000,
                payments: [{ amount: 40000, status: 'CONFIRMADO' }],
            })).toBe(60000);
        });

        test('getPaymentStatus devuelve EXONERADO si exempt', () => {
            expect(getPaymentStatus({ totalPrice: 100000, payments: [], exempt: true })).toBe('EXONERADO');
        });
    });
});