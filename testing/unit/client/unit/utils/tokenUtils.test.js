/**
 * Tests del módulo: Auth (cliente) - decodificación de JWT
 * Cubre: client/src/utils/tokenUtils.js
 *
 * Verifica utilidades para inspeccionar tokens JWT sin verificar firma
 * (usado para gestionar expiración de sesión).
 */

import { describe, test, expect } from 'vitest';
import {
  decodeToken,
  getTokenExpiration,
  isTokenExpiringSoon,
  getMillisecondsUntilExpiration,
} from '@client-src/utils/tokenUtils.js';

// Helper: genera un JWT-like token con payload arbitrario
const makeToken = (payload) => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.signature`;
};

describe('Módulo: Auth — Token utils (client)', () => {
  describe('decodeToken', () => {
    test('devuelve null para tokens vacíos o nulos', () => {
      expect(decodeToken('')).toBeNull();
      expect(decodeToken(null)).toBeNull();
      expect(decodeToken(undefined)).toBeNull();
    });

    test('decodifica un token válido', () => {
      const token = makeToken({ sub: '123', exp: 9999999999, roles: ['ADMIN'] });
      const decoded = decodeToken(token);
      expect(decoded).toEqual({ sub: '123', exp: 9999999999, roles: ['ADMIN'] });
    });

    test('devuelve null para tokens sin payload', () => {
      expect(decodeToken('no.dots')).toBeNull();
      expect(decodeToken('header..signature')).toBeNull();
    });

    test('devuelve null para tokens malformados', () => {
      expect(decodeToken('header.bas64-invalid.signature')).toBeNull();
    });
  });

  describe('getTokenExpiration', () => {
    test('devuelve null si el token no es válido', () => {
      expect(getTokenExpiration('')).toBeNull();
      expect(getTokenExpiration('xxx')).toBeNull();
    });

    test('devuelve la fecha de expiración del token', () => {
      const exp = Math.floor(Date.now() / 1000) + 3600;
      const token = makeToken({ exp });
      const expiration = getTokenExpiration(token);
      expect(expiration).toBeInstanceOf(Date);
      expect(expiration.getTime()).toBe(exp * 1000);
    });

    test('devuelve null si el token no tiene campo exp', () => {
      const token = makeToken({ sub: '123' });
      expect(getTokenExpiration(token)).toBeNull();
    });
  });

  describe('isTokenExpiringSoon', () => {
    test('devuelve false para tokens inválidos', () => {
      expect(isTokenExpiringSoon('')).toBe(false);
      expect(isTokenExpiringSoon('xxx')).toBe(false);
    });

    test('devuelve true para tokens que expiran en menos de 5 minutos (default)', () => {
      const exp = Math.floor(Date.now() / 1000) + 120; // 2 minutos
      const token = makeToken({ exp });
      expect(isTokenExpiringSoon(token)).toBe(true);
    });

    test('devuelve false para tokens con expiración lejana', () => {
      const exp = Math.floor(Date.now() / 1000) + 3600; // 1 hora
      const token = makeToken({ exp });
      expect(isTokenExpiringSoon(token)).toBe(false);
    });

    test('acepta umbral de minutos personalizado', () => {
      const exp = Math.floor(Date.now() / 1000) + 600; // 10 minutos
      const token = makeToken({ exp });
      expect(isTokenExpiringSoon(token, 15)).toBe(true);
      expect(isTokenExpiringSoon(token, 5)).toBe(false);
    });

    test('devuelve false para tokens ya expirados', () => {
      const exp = Math.floor(Date.now() / 1000) - 100; // hace 100 segundos
      const token = makeToken({ exp });
      expect(isTokenExpiringSoon(token)).toBe(false);
    });
  });

  describe('getMillisecondsUntilExpiration', () => {
    test('devuelve null para tokens inválidos', () => {
      expect(getMillisecondsUntilExpiration('')).toBeNull();
      expect(getMillisecondsUntilExpiration('invalid')).toBeNull();
    });

    test('devuelve los milisegundos restantes', () => {
      const exp = Math.floor(Date.now() / 1000) + 600;
      const token = makeToken({ exp });
      const ms = getMillisecondsUntilExpiration(token);
      expect(ms).toBeGreaterThan(500_000);
      expect(ms).toBeLessThan(700_000);
    });

    test('devuelve 0 para tokens ya expirados (clamp)', () => {
      const exp = Math.floor(Date.now() / 1000) - 1000;
      const token = makeToken({ exp });
      expect(getMillisecondsUntilExpiration(token)).toBe(0);
    });
  });
});