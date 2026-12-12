/**
 * Tests del módulo: Ganar — Validadores (server)
 * Cubre: server/utils/guestValidators.js
 */

import { validateGuest } from '@server-utils/guestValidators.js';

describe('Módulo: Ganar — Validadores (server)', () => {
    const validGuest = () => ({
        fullName: 'Juan Pérez',
        email: 'juan@example.com',
        phone: '+57 300 1234567',
        status: 'NUEVO',
    });

    test('acepta invitado válido', () => {
        const r = validateGuest(validGuest());
        expect(r.valid).toBe(true);
    });

    test('rechaza falta de nombre', () => {
        const r = validateGuest({ ...validGuest(), fullName: '' });
        expect(r.valid).toBe(false);
        expect(r.errors.some((e) => e.field === 'fullName')).toBe(true);
    });

    test('rechaza nombre muy corto', () => {
        const r = validateGuest({ ...validGuest(), fullName: 'Jo' });
        expect(r.valid).toBe(false);
    });

    test('rechaza nombre muy largo', () => {
        const r = validateGuest({ ...validGuest(), fullName: 'A'.repeat(101) });
        expect(r.valid).toBe(false);
    });

    test('rechaza email con formato inválido', () => {
        const r = validateGuest({ ...validGuest(), email: 'malo' });
        expect(r.valid).toBe(false);
    });

    test('email es opcional pero si está debe ser válido', () => {
        expect(validateGuest({ ...validGuest(), email: '' }).valid).toBe(true);
        expect(validateGuest({ ...validGuest(), email: 'malo' }).valid).toBe(false);
    });

    test('rechaza teléfono con formato inválido', () => {
        const r = validateGuest({ ...validGuest(), phone: 'abc' });
        expect(r.valid).toBe(false);
    });

    test('rechaza status inválido', () => {
        const r = validateGuest({ ...validGuest(), status: 'OTRO' });
        expect(r.valid).toBe(false);
        expect(r.errors.some((e) => e.field === 'status')).toBe(true);
    });

    test('acepta status válido', () => {
        expect(validateGuest({ ...validGuest(), status: 'CONTACTADO' }).valid).toBe(true);
        expect(validateGuest({ ...validGuest(), status: 'CONSOLIDADO' }).valid).toBe(true);
        expect(validateGuest({ ...validGuest(), status: 'GANADO' }).valid).toBe(true);
        expect(validateGuest({ ...validGuest(), status: 'INACTIVO' }).valid).toBe(true);
    });

    test('status es opcional', () => {
        const r = validateGuest({
            fullName: 'Juan',
            email: 'juan@example.com',
        });
        expect(r.valid).toBe(true);
    });
});
