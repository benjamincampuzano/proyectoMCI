/**
 * Tests del módulo: Escuela de Artes — Validadores (server)
 * Cubre: server/utils/artSchoolValidators.js
 */

import { validateArtClassEnrollment } from '@server-utils/artSchoolValidators.js';

describe('Módulo: Escuela de Artes — Validadores (server)', () => {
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
        expect(r.errors.some((e) => e.field === 'artClass')).toBe(true);
    });

    test('rechaza si la edad es menor que minAge', () => {
        const r = validateArtClassEnrollment({
            data: { ...validData(), age: 8 },
            artClass: validClass(),
        });
        expect(r.valid).toBe(false);
        expect(r.errors.some((e) => /mínima/.test(e.message))).toBe(true);
    });

    test('rechaza si la edad es mayor que maxAge', () => {
        const r = validateArtClassEnrollment({
            data: { ...validData(), age: 120 },
            artClass: { ...validClass(), maxAge: 99 },
        });
        expect(r.valid).toBe(false);
        expect(r.errors.some((e) => /máxima/.test(e.message))).toBe(true);
    });

    test('rechaza email inválido', () => {
        const r = validateArtClassEnrollment({
            data: { ...validData(), email: 'malo' },
            artClass: validClass(),
        });
        expect(r.valid).toBe(false);
    });

    test('rechaza si la edad no es número', () => {
        const r = validateArtClassEnrollment({
            data: { ...validData(), age: 'abc' },
            artClass: validClass(),
        });
        expect(r.valid).toBe(false);
        expect(r.errors.some((e) => e.field === 'age')).toBe(true);
    });
});