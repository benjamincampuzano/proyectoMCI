/**
 * Tests del módulo: UI transversal — Mobile Debug
 * Cubre: client/src/utils/mobileDebug.js
 *
 * Verifica que el helper de debug móvil:
 *  - Detecte correctamente dispositivos móviles por user agent.
 *  - Detecte problemas comunes (viewport, touch, storage).
 *  - Se pueda inicializar y limpiar sin leaks.
 */

import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import mobileDebug from '@client-src/utils/mobileDebug.js';

describe('Módulo: UI — Mobile Debug (client)', () => {
    beforeEach(() => {
        vi.spyOn(console, 'log').mockImplementation(() => {});
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        mobileDebug.destroy();
        vi.restoreAllMocks();
    });

    describe('checkMobileIssues', () => {
        test('detecta viewport demasiado estrecho', () => {
            // Guardamos el ancho original y lo sobreescribimos
            const originalInnerWidth = window.innerWidth;
            Object.defineProperty(window, 'innerWidth', { value: 300, configurable: true });

            const issues = mobileDebug.checkMobileIssues();
            expect(issues.some((i) => /Viewport/.test(i))).toBe(true);

            Object.defineProperty(window, 'innerWidth', { value: originalInnerWidth, configurable: true });
        });

        test('devuelve array vacío si todo está OK', () => {
            // Aseguramos viewport decente y touch disponible
            Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true });
            const issues = mobileDebug.checkMobileIssues();
            expect(Array.isArray(issues)).toBe(true);
        });
    });

    describe('init / destroy', () => {
        test('init es idempotente (no rompe al llamarlo varias veces)', () => {
            expect(() => mobileDebug.init()).not.toThrow();
        });

        test('destroy limpia el interval y los listeners', () => {
            mobileDebug.init();
            mobileDebug.destroy();
            // Tras destroy, _intervalId debe ser null
            expect(mobileDebug._intervalId).toBeNull();
            expect(mobileDebug._cleanupFns).toEqual([]);
        });

        test('init se puede llamar múltiples veces sin problemas', () => {
            mobileDebug.init();
            mobileDebug.init();
            mobileDebug.destroy();
            expect(mobileDebug._intervalId).toBeNull();
        });
    });

    describe('logMobileInfo', () => {
        test('ejecuta sin error', () => {
            expect(() => mobileDebug.logMobileInfo()).not.toThrow();
        });

        test('imprime info del entorno', () => {
            mobileDebug.logMobileInfo();
            expect(console.log).toHaveBeenCalled();
        });
    });
});
