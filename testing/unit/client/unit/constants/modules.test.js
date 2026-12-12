/**
 * Tests del módulo: Coordinadores — Constantes de módulos (cliente)
 * Cubre: client/src/constants/modules.js
 */

import { describe, test, expect } from 'vitest';
import {
    MODULES,
    VALID_MODULES,
    MODULE_DISPLAY_NAMES,
    isValidModule,
    normalizeModuleName,
} from '@client-src/constants/modules.js';

describe('Módulo: Constantes — Modules (client)', () => {
    describe('MODULES', () => {
        test('define los módulos esperados', () => {
            expect(MODULES.GANAR).toBe('ganar');
            expect(MODULES.CONSOLIDAR).toBe('consolidar');
            expect(MODULES.ENVIAR).toBe('enviar');
            expect(MODULES.DISCIPLAR).toBe('discipular');
            expect(MODULES.ARTES).toBe('escuela-de-artes');
        });
    });

    describe('VALID_MODULES', () => {
        test('contiene todos los valores de MODULES', () => {
            for (const mod of Object.values(MODULES)) {
                expect(VALID_MODULES).toContain(mod);
            }
        });
    });

    describe('normalizeModuleName', () => {
        test('lowercase + trim + guiones', () => {
            expect(normalizeModuleName('  Ganar  ')).toBe('ganar');
            expect(normalizeModuleName('Escuela de Artes')).toBe('escuela-de-artes');
        });

        test('devuelve "" para vacío/null', () => {
            expect(normalizeModuleName('')).toBe('');
            expect(normalizeModuleName(null)).toBe('');
        });
    });

    describe('isValidModule', () => {
        test('true para módulos válidos', () => {
            expect(isValidModule('ganar')).toBe(true);
            expect(isValidModule('Encuentro')).toBe(true);
        });

        test('false para módulos desconocidos', () => {
            expect(isValidModule('foo')).toBe(false);
            expect(isValidModule('baz')).toBe(false);
        });

        test('false para entradas vacías', () => {
            expect(isValidModule('')).toBe(false);
            expect(isValidModule(null)).toBe(false);
        });
    });

    describe('MODULE_DISPLAY_NAMES', () => {
        test('tiene etiqueta en español para cada módulo', () => {
            for (const mod of Object.values(MODULES)) {
                expect(MODULE_DISPLAY_NAMES[mod]).toBeTruthy();
            }
        });

        test('los nombres están en español', () => {
            expect(MODULE_DISPLAY_NAMES[MODULES.GANAR]).toBe('Ganar');
            expect(MODULE_DISPLAY_NAMES[MODULES.DISCIPLAR]).toBe('Discipular');
            expect(MODULE_DISPLAY_NAMES[MODULES.ARTES]).toBe('Escuela de Artes');
        });
    });
});
