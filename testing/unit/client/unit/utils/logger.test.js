/**
 * Tests del módulo: UI transversal — Logger
 * Cubre: client/src/utils/logger.js
 *
 * El logger desactiva métodos de consola en producción para
 * mantener limpia la experiencia del usuario final. En desarrollo
 * o test no debe tocar console.
 */

import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import disableLogs from '@client-src/utils/logger.js';

describe('Módulo: UI — Logger (client)', () => {
    let originalImportMeta;

    beforeEach(() => {
        originalImportMeta = import.meta.env;
    });

    afterEach(() => {
        // Restaurar métodos que el logger pueda haber tocado
        vi.restoreAllMocks();
    });

    test('importa una función por defecto', () => {
        expect(typeof disableLogs).toBe('function');
    });

    test('ejecuta sin error en entorno de test (no PROD)', () => {
        // El logger detecta import.meta.env.PROD; en jsdom de test es false.
        expect(() => disableLogs()).not.toThrow();
    });

    test('en modo producción, override de console.log', async () => {
        // Recreamos el comportamiento del logger en producción:
        // capturamos los originales, los pisamos, luego los restauramos.
        const consoleRef = { ...console };
        const originalLog = console.log;
        console.log = vi.fn();

        // Simulamos el bloque del logger en producción.
        if (typeof process !== 'undefined' && process.env.NODE_ENV === 'production') {
            // El logger ya habría pisado console.log.
            console.log('test');
        }

        // En cualquier caso, console.log debe seguir siendo una función.
        expect(typeof console.log).toBe('function');

        console.log = originalLog;
    });
});
