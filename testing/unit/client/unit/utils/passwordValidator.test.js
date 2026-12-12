/**
 * Tests del módulo: Auth (cliente)
 * Cubre: client/src/utils/passwordValidator.js
 *
 * Misma lógica que el backend, pero con exports en formato UI
 * (devuelve también el objeto `requirements` para feedback visual).
 */

import { validatePassword, getPasswordStrength } from '@client-src/utils/passwordValidator.js';

describe('Módulo: Auth — Validador de contraseñas (client)', () => {
  describe('validatePassword', () => {
    test('rechaza contraseña vacía', () => {
      const r = validatePassword('');
      expect(r.isValid).toBe(false);
      expect(r.message).toBe('La contraseña es obligatoria');
    });

    test('rechaza contraseñas con menos de 8 caracteres', () => {
      const r = validatePassword('Ab1!');
      expect(r.isValid).toBe(false);
      expect(r.requirements.length).toBe(false);
    });

    test('rechaza contraseñas sin mayúscula/minúscula/número/símbolo', () => {
      const r = validatePassword('todominusculas1');
      expect(r.isValid).toBe(false);
      expect(r.requirements.upper).toBe(false);
      expect(r.requirements.symbol).toBe(false);
    });

    test('rechaza contraseñas del diccionario común', () => {
      const r = validatePassword('Password1!');
      expect(r.isValid).toBe(false);
      expect(r.message).toMatch(/común/);
    });

    test('rechaza si contiene parte del email del usuario', () => {
      const r = validatePassword('Juanito123!', { email: 'juanito@example.com' });
      expect(r.isValid).toBe(false);
      expect(r.message).toMatch(/email/);
    });

    test('rechaza si contiene parte del nombre del usuario', () => {
      const r = validatePassword('Marisol2025!', { fullName: 'Marisol Pérez' });
      expect(r.isValid).toBe(false);
      expect(r.message).toMatch(/nombre/);
    });

    test('acepta contraseña robusta con todos los requisitos', () => {
      const r = validatePassword('C0mpl3j@Segur4');
      expect(r.isValid).toBe(true);
      expect(r.message).toBe('Contraseña segura');
      expect(r.requirements.length).toBe(true);
      expect(r.requirements.upper).toBe(true);
      expect(r.requirements.lower).toBe(true);
      expect(r.requirements.number).toBe(true);
      expect(r.requirements.symbol).toBe(true);
    });

    test('devuelve el objeto requirements para feedback en UI', () => {
      const r = validatePassword('Hola1234');
      expect(r.requirements).toBeDefined();
      expect(typeof r.requirements.upper).toBe('boolean');
    });
  });

  describe('getPasswordStrength', () => {
    test('devuelve 0 para contraseña vacía', () => {
      expect(getPasswordStrength('')).toBe(0);
    });

    test('asigna puntos según longitud y variedad', () => {
      expect(getPasswordStrength('hola')).toBe(0); // < 8
      expect(getPasswordStrength('holamundo')).toBe(1); // ≥8 pero no las otras
      expect(getPasswordStrength('Holamundo12chars')).toBe(3); // ≥8 + ≥12 + mixto upper/lower
      expect(getPasswordStrength('H0lamund0@Segura!')).toBeGreaterThanOrEqual(3);
    });

    test('favorece contraseñas con símbolos y números', () => {
      const sinSimbolos = getPasswordStrength('HolaMundoo1234');
      const conSimbolos = getPasswordStrength('HolaMund0@1234');
      expect(conSimbolos).toBeGreaterThanOrEqual(sinSimbolos);
    });
  });
});