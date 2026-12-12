/**
 * Tests del módulo: Convenciones — Servicio
 * Cubre: server/services/conventionService.js
 */

import {
    hasConventionCapacity,
    getConventionOccupancy,
    canRegisterForConvention,
    buildPaymentSummary,
    sumConfirmedPayments,
    calculateBalance,
    getPaymentStatus,
    getPaymentPercentage,
} from '@server-services/conventionService.js';

describe('Módulo: Convenciones — Servicio (server)', () => {
    describe('hasConventionCapacity', () => {
        test('true si hay cupos disponibles', () => {
            expect(hasConventionCapacity({ capacity: 100, enrolledCount: 50 })).toBe(true);
        });

        test('false si la convención está llena', () => {
            expect(hasConventionCapacity({ capacity: 100, enrolledCount: 100 })).toBe(false);
        });

        test('true si capacity = 0 (sin límite)', () => {
            expect(hasConventionCapacity({ capacity: 0, enrolledCount: 0 })).toBe(true);
        });

        test('false si no hay convención', () => {
            expect(hasConventionCapacity(null)).toBe(false);
        });
    });

    describe('getConventionOccupancy', () => {
        test('0% para convención vacía', () => {
            expect(getConventionOccupancy({ capacity: 100, enrolledCount: 0 })).toBe(0);
        });

        test('100% para convención llena', () => {
            expect(getConventionOccupancy({ capacity: 100, enrolledCount: 100 })).toBe(100);
        });

        test('redondea al entero más cercano', () => {
            expect(getConventionOccupancy({ capacity: 3, enrolledCount: 1 })).toBe(33);
        });

        test('NO supera 100% aunque enrolled > capacity', () => {
            expect(getConventionOccupancy({ capacity: 100, enrolledCount: 150 })).toBe(100);
        });

        test('0% si capacity es 0', () => {
            expect(getConventionOccupancy({ capacity: 0, enrolledCount: 0 })).toBe(0);
        });

        test('0% si no hay convención', () => {
            expect(getConventionOccupancy(null)).toBe(0);
        });
    });

    describe('canRegisterForConvention', () => {
        test('true si hay capacidad', () => {
            expect(canRegisterForConvention({ capacity: 100, enrolledCount: 50 })).toBe(true);
        });

        test('false si no hay capacidad', () => {
            expect(canRegisterForConvention({ capacity: 100, enrolledCount: 100 })).toBe(false);
        });
    });

    describe('buildPaymentSummary', () => {
        test('construye el resumen completo', () => {
            const registration = {
                totalPrice: 100000,
                payments: [{ amount: 40000, status: 'CONFIRMADO' }],
                exempt: false,
            };
            const summary = buildPaymentSummary(registration);
            expect(summary.balance).toBe(60000);
            expect(summary.status).toBe('PARCIAL');
            expect(summary.percentage).toBe(40);
        });

        test('respeta exoneración', () => {
            const summary = buildPaymentSummary({
                totalPrice: 100000,
                payments: [],
                exempt: true,
            });
            expect(summary.balance).toBe(0);
            expect(summary.status).toBe('EXONERADO');
            expect(summary.percentage).toBe(100);
        });
    });

    describe('Re-exports de payments core', () => {
        test('sumConfirmedPayments funciona', () => {
            expect(sumConfirmedPayments([
                { amount: 50000, status: 'CONFIRMADO' },
                { amount: 20000, status: 'RECHAZADO' },
            ])).toBe(50000);
        });

        test('calculateBalance funciona', () => {
            expect(calculateBalance({
                totalPrice: 100000,
                payments: [{ amount: 30000, status: 'CONFIRMADO' }],
            })).toBe(70000);
        });

        test('getPaymentStatus devuelve PAGADO si cubierto', () => {
            expect(getPaymentStatus({
                totalPrice: 100000,
                payments: [{ amount: 100000, status: 'CONFIRMADO' }],
            })).toBe('PAGADO');
        });

        test('getPaymentPercentage redondea', () => {
            expect(getPaymentPercentage({
                totalPrice: 100000,
                payments: [{ amount: 33333, status: 'CONFIRMADO' }],
            })).toBe(33);
        });
    });
});