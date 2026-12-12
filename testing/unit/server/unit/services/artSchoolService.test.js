/**
 * Tests del módulo: Escuela de Artes — Servicio
 * Cubre: server/services/artSchoolService.js
 */

import {
    hasArtClassCapacity,
    applyMultipleClassesDiscount,
    getArtClassOccupancy,
    isAgeWithinRange,
    buildArtSchoolPaymentSummary,
} from '@server-services/artSchoolService.js';

describe('Módulo: Escuela de Artes — Servicio (server)', () => {
    describe('hasArtClassCapacity', () => {
        test('true si hay cupos', () => {
            expect(hasArtClassCapacity({ capacity: 20, enrolledCount: 5 })).toBe(true);
        });

        test('false si está llena', () => {
            expect(hasArtClassCapacity({ capacity: 20, enrolledCount: 20 })).toBe(false);
        });

        test('false si no hay clase', () => {
            expect(hasArtClassCapacity(null)).toBe(false);
        });

        test('false si capacity es 0', () => {
            expect(hasArtClassCapacity({ capacity: 0, enrolledCount: 0 })).toBe(false);
        });
    });

    describe('applyMultipleClassesDiscount', () => {
        test('sin descuento para 1 clase', () => {
            expect(applyMultipleClassesDiscount(100000, 1)).toBe(100000);
        });

        test('10% descuento para 2 clases', () => {
            expect(applyMultipleClassesDiscount(100000, 2)).toBe(90000);
        });

        test('15% descuento para 3 o más', () => {
            expect(applyMultipleClassesDiscount(100000, 3)).toBe(85000);
        });

        test('maneja strings numéricos', () => {
            expect(applyMultipleClassesDiscount('100000', 2)).toBe(90000);
        });

        test('maneja precio 0', () => {
            expect(applyMultipleClassesDiscount(0, 2)).toBe(0);
        });
    });

    describe('getArtClassOccupancy', () => {
        test('calcula correctamente', () => {
            expect(getArtClassOccupancy({ capacity: 20, enrolledCount: 5 })).toBe(25);
        });

        test('100% cuando está llena', () => {
            expect(getArtClassOccupancy({ capacity: 20, enrolledCount: 20 })).toBe(100);
        });

        test('NO supera 100% aunque exceda', () => {
            expect(getArtClassOccupancy({ capacity: 20, enrolledCount: 30 })).toBe(100);
        });

        test('0% si no hay clase', () => {
            expect(getArtClassOccupancy(null)).toBe(0);
        });
    });

    describe('isAgeWithinRange', () => {
        test('true si está dentro del rango', () => {
            expect(isAgeWithinRange(25, { minAge: 18, maxAge: 99 })).toBe(true);
        });

        test('false si es menor que minAge', () => {
            expect(isAgeWithinRange(15, { minAge: 18 })).toBe(false);
        });

        test('false si es mayor que maxAge', () => {
            expect(isAgeWithinRange(120, { maxAge: 99 })).toBe(false);
        });

        test('true si no hay minAge/maxAge definidos', () => {
            expect(isAgeWithinRange(50, {})).toBe(true);
        });

        test('false si edad no es número', () => {
            expect(isAgeWithinRange('abc', { minAge: 18 })).toBe(false);
        });

        test('false si no hay clase', () => {
            expect(isAgeWithinRange(25, null)).toBe(false);
        });
    });

    describe('buildArtSchoolPaymentSummary', () => {
        test('incluye precio original, final y descuento', () => {
            const summary = buildArtSchoolPaymentSummary({
                totalPrice: 100000,
                payments: [],
                classesCount: 2,
            });
            expect(summary.originalPrice).toBe(100000);
            expect(summary.finalPrice).toBe(90000);
            expect(summary.discount).toBe(10000);
            expect(summary.status).toBe('PENDIENTE');
        });

        test('sin descuento para 1 clase', () => {
            const summary = buildArtSchoolPaymentSummary({
                totalPrice: 100000,
                payments: [],
                classesCount: 1,
            });
            expect(summary.finalPrice).toBe(100000);
            expect(summary.discount).toBe(0);
        });
    });
});