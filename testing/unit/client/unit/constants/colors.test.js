/**
 * Tests del módulo: UI transversal — Constantes de colores
 * Cubre: client/src/constants/colors.js
 *
 * Verifica las paletas institucionales y los mapas semánticos.
 */

import { describe, test, expect } from 'vitest';
import {
    colors,
    semanticColors,
    darkColors,
    getColorClass,
    tailwindColors,
} from '@client-src/constants/colors.js';

describe('Módulo: Constantes — Colors (client)', () => {
    describe('colors', () => {
        test('define paletas primarias', () => {
            expect(colors.primary[500]).toBe('#3b82f6');
            expect(colors.primary[600]).toBe('#2563eb');
        });

        test('define paletas de grises', () => {
            expect(colors.gray[500]).toBe('#6b7280');
        });

        test('define paletas semánticas (success, warning, error, info)', () => {
            expect(colors.success[500]).toBe('#22c55e');
            expect(colors.warning[500]).toBe('#f59e0b');
            expect(colors.error[500]).toBe('#ef4444');
            expect(colors.info[500]).toBe('#0ea5e9');
        });
    });

    describe('semanticColors', () => {
        test('mapea backgrounds', () => {
            expect(semanticColors.background).toBeDefined();
        });

        test('mapea textos', () => {
            expect(semanticColors.text.primary).toBeDefined();
        });

        test('mapea botones', () => {
            expect(semanticColors.button.primary.bg).toBeDefined();
            expect(semanticColors.button.primary.text).toBeDefined();
        });
    });

    describe('darkColors', () => {
        test('define colores para modo oscuro', () => {
            expect(darkColors.background.primary).toBeDefined();
            expect(darkColors.text.primary).toBeDefined();
        });
    });

    describe('getColorClass', () => {
        test('devuelve el color en el path dado', () => {
            expect(getColorClass('text.primary')).toBeDefined();
            expect(getColorClass('background.primary')).toBeDefined();
        });

        test('soporta modo oscuro', () => {
            const dark = getColorClass('text.primary', true);
            const light = getColorClass('text.primary', false);
            expect(dark).toBeDefined();
            expect(light).toBeDefined();
        });

        test('devuelve "" para paths inexistentes', () => {
            expect(getColorClass('foo.bar.baz')).toBe('');
        });
    });

    describe('tailwindColors', () => {
        test('expone las paletas para usar en Tailwind', () => {
            expect(tailwindColors.primary).toEqual(colors.primary);
            expect(tailwindColors.success).toEqual(colors.success);
            expect(tailwindColors.gray).toEqual(colors.gray);
        });
    });
});
