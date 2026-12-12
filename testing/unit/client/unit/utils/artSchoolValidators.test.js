/**
 * Tests del módulo: Escuela de Artes — Validadores
 * Cubre: client/src/utils/artSchoolValidators.js
 */

import { describe, test, expect } from 'vitest';
import {
    hasAvailableSeats,
    validateArtClassEnrollment,
    getClassOccupancy,
    getOccupancyLabel,
} from '@client-src/utils/artSchoolValidators.js';

describe('Módulo: Escuela de Artes — Validadores (client)', () => {
    describe('hasAvailableSeats', () => {
        test('true si hay cupos disponibles', () => {
            expect(hasAvailableSeats({ capacity: 20, enrolledCount: 5 })).toBe(true);
        });

        test('false si la clase está llena', () => {
            expect(hasAvailableSeats({ capacity: 20, enrolledCount: 20 })).toBe(false);
        });

        test('false si enrolled > capacity', () => {
            expect(hasAvailableSeats({ capacity: 20, enrolledCount: 25 })).toBe(false);
        });

        test('false si no hay clase', () => {
            expect(hasAvailableSeats(null)).toBe(false);
        });

        test('false si capacity es 0', () => {
            expect(hasAvailableSeats({ capacity: 0, enrolledCount: 0 })).toBe(false);
        });
    });

    describe('validateArtClassEnrollment', () => {
        const validClass = () => ({ capacity: 10, enrolledCount: 5, minAge: 10, maxAge: 99 });
        const validData = () => ({
            fullName: 'Ana López',
            email: 'ana@example.com',
            phone: '+57 300 1234567',
            age: 25,
        });

        test('acepta inscripción válida con cupos disponibles', () => {
            const r = validateArtClassEnrollment({ data: validData(), artClass: validClass() });
            expect(r.valid).toBe(true);
        });

        test('rechaza si la clase está llena', () => {
            const r = validateArtClassEnrollment({
                data: validData(),
                artClass: { capacity: 10, enrolledCount: 10 },
            });
            expect(r.valid).toBe(false);
            expect(r.errors.some((e) => /cupos/.test(e))).toBe(true);
        });

        test('rechaza si la edad es menor que minAge', () => {
            const r = validateArtClassEnrollment({
                data: { ...validData(), age: 8 },
                artClass: { ...validClass() },
            });
            expect(r.valid).toBe(false);
            expect(r.errors.some((e) => /mínima/.test(e))).toBe(true);
        });

        test('rechaza si la edad es mayor que maxAge', () => {
            const r = validateArtClassEnrollment({
                data: { ...validData(), age: 120 },
                artClass: { ...validClass(), maxAge: 100 },
            });
            expect(r.valid).toBe(false);
            expect(r.errors.some((e) => /máxima/.test(e))).toBe(true);
        });

        test('rechaza email inválido', () => {
            const r = validateArtClassEnrollment({
                data: { ...validData(), email: 'no' },
                artClass: validClass(),
            });
            expect(r.valid).toBe(false);
        });

        test('rechaza teléfono con formato inválido', () => {
            const r = validateArtClassEnrollment({
                data: { ...validData(), phone: 'abc' },
                artClass: validClass(),
            });
            expect(r.valid).toBe(false);
        });

        test('teléfono vacío es OK (campo opcional en algunas clases)', () => {
            const r = validateArtClassEnrollment({
                data: { ...validData(), phone: '' },
                artClass: validClass(),
            });
            expect(r.valid).toBe(true);
        });

        test('rechaza edad no numérica', () => {
            const r = validateArtClassEnrollment({
                data: { ...validData(), age: 'abc' },
                artClass: validClass(),
            });
            expect(r.valid).toBe(false);
        });
    });

    describe('getClassOccupancy', () => {
        test('0% para clase vacía', () => {
            expect(getClassOccupancy({ capacity: 10, enrolledCount: 0 })).toBe(0);
        });

        test('100% para clase llena', () => {
            expect(getClassOccupancy({ capacity: 10, enrolledCount: 10 })).toBe(100);
        });

        test('redondea al entero más cercano', () => {
            expect(getClassOccupancy({ capacity: 3, enrolledCount: 1 })).toBe(33);
        });

        test('NO supera 100% aunque enrolled > capacity', () => {
            expect(getClassOccupancy({ capacity: 10, enrolledCount: 15 })).toBe(100);
        });

        test('0% si no hay capacidad definida', () => {
            expect(getClassOccupancy({ enrolledCount: 5 })).toBe(0);
            expect(getClassOccupancy(null)).toBe(0);
        });
    });

    describe('getOccupancyLabel', () => {
        test('etiquetas por nivel de ocupación', () => {
            expect(getOccupancyLabel({ capacity: 10, enrolledCount: 0 })).toBe('Vacía');
            expect(getOccupancyLabel({ capacity: 10, enrolledCount: 5 })).toBe('Media ocupación');
            expect(getOccupancyLabel({ capacity: 10, enrolledCount: 9 })).toBe('Casi llena');
            expect(getOccupancyLabel({ capacity: 10, enrolledCount: 10 })).toBe('Completa');
        });
    });
});