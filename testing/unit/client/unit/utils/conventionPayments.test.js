/**
 * Tests del módulo: Convenciones — Pagos
 * Cubre: client/src/utils/conventionPayments.js
 *
 * Funciones puras que calculan saldo / estado de pago a partir de
 * una inscripción y sus abonos.
 */

import { describe, test, expect } from 'vitest';
import {
    PAYMENT_STATUS,
    sumConfirmedPayments,
    calculateBalance,
    getPaymentStatus,
    getPaymentPercentage,
    getPaymentStatusLabel,
    getPaymentStatusColor,
} from '@client-src/utils/conventionPayments.js';

describe('Módulo: Convenciones — Pagos (client)', () => {
    describe('sumConfirmedPayments', () => {
        test('suma solo pagos confirmados', () => {
            const payments = [
                { amount: 50000, status: 'CONFIRMADO' },
                { amount: 30000, status: 'PAGADO' },
                { amount: 20000, status: 'RECHAZADO' }, // no suma
            ];
            expect(sumConfirmedPayments(payments)).toBe(80000);
        });

        test('suma pagos sin status (compatibilidad legacy)', () => {
            expect(sumConfirmedPayments([{ amount: 50000 }, { amount: 25000 }])).toBe(75000);
        });

        test('devuelve 0 con array vacío o inválido', () => {
            expect(sumConfirmedPayments([])).toBe(0);
            expect(sumConfirmedPayments(null)).toBe(0);
            expect(sumConfirmedPayments(undefined)).toBe(0);
        });

        test('ignora pagos con amount inválido', () => {
            const payments = [
                { amount: 50000, status: 'CONFIRMADO' },
                { amount: 'abc', status: 'CONFIRMADO' },
                { amount: null, status: 'CONFIRMADO' },
            ];
            expect(sumConfirmedPayments(payments)).toBe(50000);
        });
    });

    describe('calculateBalance', () => {
        test('devuelve saldo pendiente cuando hay abonos parciales', () => {
            expect(calculateBalance({
                totalPrice: 100000,
                payments: [{ amount: 40000, status: 'CONFIRMADO' }],
            })).toBe(60000);
        });

        test('devuelve 0 cuando está totalmente pagado', () => {
            expect(calculateBalance({
                totalPrice: 100000,
                payments: [{ amount: 100000, status: 'CONFIRMADO' }],
            })).toBe(0);
        });

        test('devuelve 0 cuando está exonerado', () => {
            expect(calculateBalance({
                totalPrice: 100000,
                payments: [],
                exempt: true,
            })).toBe(0);
        });

        test('NO devuelve saldo negativo si los abonos superan el total', () => {
            expect(calculateBalance({
                totalPrice: 100000,
                payments: [{ amount: 150000, status: 'CONFIRMADO' }],
            })).toBe(0);
        });

        test('devuelve totalPrice cuando no hay pagos', () => {
            expect(calculateBalance({ totalPrice: 100000, payments: [] })).toBe(100000);
        });
    });

    describe('getPaymentStatus', () => {
        test('PENDIENTE si no hay pagos', () => {
            expect(getPaymentStatus({ totalPrice: 100000, payments: [] })).toBe(PAYMENT_STATUS.PENDIENTE);
        });

        test('PARCIAL si los pagos son menores al total', () => {
            expect(getPaymentStatus({
                totalPrice: 100000,
                payments: [{ amount: 50000, status: 'CONFIRMADO' }],
            })).toBe(PAYMENT_STATUS.PARCIAL);
        });

        test('PAGADO si los pagos cubren el total', () => {
            expect(getPaymentStatus({
                totalPrice: 100000,
                payments: [{ amount: 100000, status: 'CONFIRMADO' }],
            })).toBe(PAYMENT_STATUS.PAGADO);
        });

        test('EXONERADO tiene prioridad', () => {
            expect(getPaymentStatus({
                totalPrice: 100000,
                payments: [],
                exempt: true,
            })).toBe(PAYMENT_STATUS.EXONERADO);
        });
    });

    describe('getPaymentPercentage', () => {
        test('devuelve 0 sin pagos', () => {
            expect(getPaymentPercentage({ totalPrice: 100000, payments: [] })).toBe(0);
        });

        test('devuelve 100 si está totalmente pagado', () => {
            expect(getPaymentPercentage({
                totalPrice: 100000,
                payments: [{ amount: 100000, status: 'CONFIRMADO' }],
            })).toBe(100);
        });

        test('devuelve el porcentaje correcto para pago parcial', () => {
            expect(getPaymentPercentage({
                totalPrice: 100000,
                payments: [{ amount: 25000, status: 'CONFIRMADO' }],
            })).toBe(25);
        });

        test('devuelve 100 si está exonerado', () => {
            expect(getPaymentPercentage({ totalPrice: 100000, payments: [], exempt: true })).toBe(100);
        });

        test('NO supera 100 aunque los pagos pasen del total', () => {
            expect(getPaymentPercentage({
                totalPrice: 100000,
                payments: [{ amount: 200000, status: 'CONFIRMADO' }],
            })).toBe(100);
        });

        test('devuelve 100 si no hay totalPrice (caso edge)', () => {
            expect(getPaymentPercentage({ totalPrice: 0, payments: [] })).toBe(100);
        });
    });

    describe('getPaymentStatusLabel', () => {
        test('etiquetas en español', () => {
            expect(getPaymentStatusLabel(PAYMENT_STATUS.PENDIENTE)).toBe('Pendiente');
            expect(getPaymentStatusLabel(PAYMENT_STATUS.PARCIAL)).toBe('Pago parcial');
            expect(getPaymentStatusLabel(PAYMENT_STATUS.PAGADO)).toBe('Pagado');
            expect(getPaymentStatusLabel(PAYMENT_STATUS.EXONERADO)).toBe('Exonerado');
        });

        test('devuelve "Desconocido" para estado inválido', () => {
            expect(getPaymentStatusLabel('XYZ')).toBe('Desconocido');
        });
    });

    describe('getPaymentStatusColor', () => {
        test('colores por estado', () => {
            expect(getPaymentStatusColor(PAYMENT_STATUS.PENDIENTE)).toBe('error');
            expect(getPaymentStatusColor(PAYMENT_STATUS.PARCIAL)).toBe('warning');
            expect(getPaymentStatusColor(PAYMENT_STATUS.PAGADO)).toBe('success');
            expect(getPaymentStatusColor(PAYMENT_STATUS.EXONERADO)).toBe('info');
        });
    });
});
