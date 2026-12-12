/**
 * Tests del módulo: UI transversal — Linear Animations
 * Cubre: client/src/utils/linearAnimations.js
 *
 * Funciones puras:
 *  - linearTiming / linearDurations (timing y duraciones)
 *  - linearAnimations (objetos de animación predefinidos)
 *  - generateKeyframes(name, animation): genera CSS @keyframes.
 *  - generateAnimationString(animation): genera el valor de CSS animation.
 */

import { describe, test, expect } from 'vitest';
import {
    linearTiming,
    linearDurations,
    linearAnimations,
    generateKeyframes,
    generateAnimationString,
} from '@client-src/utils/linearAnimations.js';

describe('Módulo: UI — Linear Animations (client)', () => {
    describe('linearTiming', () => {
        test('define timing functions como cubic-bezier', () => {
            expect(linearTiming.linear).toMatch(/cubic-bezier/);
            expect(linearTiming.easeIn).toMatch(/cubic-bezier/);
            expect(linearTiming.easeOut).toMatch(/cubic-bezier/);
            expect(linearTiming.easeInOut).toMatch(/cubic-bezier/);
        });

        test('incluye variantes (smooth, bouncy, elastic)', () => {
            expect(linearTiming.smooth).toMatch(/cubic-bezier/);
            expect(linearTiming.bouncy).toMatch(/cubic-bezier/);
            expect(linearTiming.elastic).toMatch(/cubic-bezier/);
        });
    });

    describe('linearDurations', () => {
        test('define duraciones estándar en milisegundos', () => {
            expect(linearDurations.instant).toBe('0ms');
            expect(linearDurations.fast).toBe('150ms');
            expect(linearDurations.normal).toBe('200ms');
            expect(linearDurations.slow).toBe('300ms');
            expect(linearDurations.slower).toBe('500ms');
            expect(linearDurations.slowest).toBe('1000ms');
        });
    });

    describe('linearAnimations', () => {
        test('define animaciones de fade', () => {
            expect(linearAnimations.fadeIn.from.opacity).toBe(0);
            expect(linearAnimations.fadeIn.to.opacity).toBe(1);
            expect(linearAnimations.fadeOut.from.opacity).toBe(1);
            expect(linearAnimations.fadeOut.to.opacity).toBe(0);
        });

        test('define animaciones de slide', () => {
            expect(linearAnimations.slideUp.from.transform).toContain('translateY');
            expect(linearAnimations.slideDown.from.transform).toContain('translateY');
        });

        test('define animaciones de scale', () => {
            expect(linearAnimations.scaleIn.from.transform).toContain('scale');
            expect(linearAnimations.scaleOut.to.transform).toContain('scale');
        });

        test('cada animación tiene duración y timing', () => {
            for (const anim of Object.values(linearAnimations)) {
                expect(anim.duration).toBeDefined();
                expect(anim.timing).toBeDefined();
            }
        });
    });

    describe('generateKeyframes', () => {
        test('genera CSS @keyframes con from/to', () => {
            const css = generateKeyframes('fade-in', linearAnimations.fadeIn);
            expect(css).toContain('@keyframes fade-in');
            expect(css).toContain('opacity');
        });

        test('genera CSS @keyframes con keyframes complejos', () => {
            const css = generateKeyframes('bounce', linearAnimations.bounceIn);
            expect(css).toContain('@keyframes bounce');
            expect(css).toContain('0%');
            expect(css).toContain('100%');
        });
    });

    describe('generateAnimationString', () => {
        test('devuelve keyframes si están definidos', () => {
            const anim = { keyframes: 'fade-in' };
            expect(generateAnimationString(anim)).toBe('fade-in');
        });

        test('genera string from→to', () => {
            const anim = linearAnimations.fadeIn;
            const result = generateAnimationString(anim);
            expect(result).toContain('opacity: 0');
            expect(result).toContain('opacity: 1');
            expect(result).toContain(' to ');
        });

        test('devuelve string vacío si no hay from/to', () => {
            expect(generateAnimationString({})).toBe('');
        });
    });
});
