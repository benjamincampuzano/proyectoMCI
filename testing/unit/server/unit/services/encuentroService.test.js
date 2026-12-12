/**
 * Tests del módulo: Encuentros — Servicio
 * Cubre: server/services/encuentroService.js
 */

import {
    hasEncuentroCapacity,
    getEncuentroOccupancy,
    buildEncuentroPaymentSummary,
} from '@server-services/encuentroService.js';

describe('Módulo: Encuentros — Servicio (server)', () => {
    describe('hasEncuentroCapacity', () => {
        test('true si hay cupos disponibles', () => {
            expect(hasEncuentroCapacity({ capacity: 50, enrolledCount: 30 })).toBe(true);
        });

        test('false si está lleno', () => {
            expect(hasEncuentroCapacity({ capacity: 50, enrolledCount: 50 })).toBe(false);
        });

        test('true si capacity = 0 (sin límite)', () => {
            expect(hasEncuentroCapacity({ capacity: 0, enrolledCount: 0 })).toBe(true);
        });

        test('false si no hay encuentro', () => {
            expect(hasEncuentroCapacity(null)).toBe(false);
        });
    });

    describe('getEncuentroOccupancy', () => {
        test('calcula porcentaje correctamente', () => {
            expect(getEncuentroOccupancy({ capacity: 100, enrolledCount: 25 })).toBe(25);
        });

        test('NO supera 100%', () => {
            expect(getEncuentroOccupancy({ capacity: 50, enrolledCount: 80 })).toBe(100);
        });

        test('0% si no hay encuentro', () => {
            expect(getEncuentroOccupancy(null)).toBe(0);
        });
    });

    describe('buildEncuentroPaymentSummary', () => {
        test('construye el resumen completo', () => {
            const summary = buildEncuentroPaymentSummary({
                totalPrice: 80000,
                payments: [{ amount: 80000, status: 'CONFIRMADO' }],
            });
            expect(summary.balance).toBe(0);
            expect(summary.status).toBe('PAGADO');
            expect(summary.percentage).toBe(100);
        });

        test('respeta exoneración', () => {
            const summary = buildEncuentroPaymentSummary({
                totalPrice: 80000,
                payments: [],
                exempt: true,
            });
            expect(summary.status).toBe('EXONERADO');
        });
    });
});