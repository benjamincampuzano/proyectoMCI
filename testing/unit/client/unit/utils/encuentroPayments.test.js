/**
 * Tests del módulo: Encuentros — Pagos
 * Cubre: client/src/utils/encuentroPayments.js (reutiliza convención)
 */

import { describe, test, expect } from 'vitest';
import {
    PAYMENT_STATUS,
    sumConfirmedPayments,
    calculateBalance,
    getPaymentStatus,
    getPaymentPercentage,
} from '@client-src/utils/encuentroPayments.js';

describe('Módulo: Encuentros — Pagos (client)', () => {
    test('PAYMENT_STATUS reusa constantes de convención', () => {
        expect(PAYMENT_STATUS.PENDIENTE).toBe('PENDIENTE');
        expect(PAYMENT_STATUS.PAGADO).toBe('PAGADO');
    });

    test('calculateBalance funciona idéntico a convención', () => {
        expect(calculateBalance({
            totalPrice: 80000,
            payments: [{ amount: 30000, status: 'CONFIRMADO' }],
        })).toBe(50000);
    });

    test('getPaymentStatus responde PAGADO si los abonos cubren el total', () => {
        expect(getPaymentStatus({
            totalPrice: 50000,
            payments: [{ amount: 50000, status: 'CONFIRMADO' }],
        })).toBe(PAYMENT_STATUS.PAGADO);
    });

    test('getPaymentPercentage redondea al entero más cercano', () => {
        const pct = getPaymentPercentage({
            totalPrice: 100000,
            payments: [{ amount: 33333, status: 'CONFIRMADO' }],
        });
        expect(pct).toBe(33);
    });

    test('sumConfirmedPayments ignora pagos rechazados', () => {
        const payments = [
            { amount: 50000, status: 'CONFIRMADO' },
            { amount: 10000, status: 'RECHAZADO' },
        ];
        expect(sumConfirmedPayments(payments)).toBe(50000);
    });
});
