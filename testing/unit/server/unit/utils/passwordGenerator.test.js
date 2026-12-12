/**
 * Tests del módulo: Gestión de usuarios
 * Cubre: server/utils/passwordGenerator.js
 *
 * Verifica que el generador de contraseñas temporales:
 * - Respete la longitud solicitada
 * - Incluya al menos un carácter de cada grupo (upper, lower, num, sym)
 * - Produzca contraseñas distintas en cada llamada (no determinista)
 * - Genere contraseñas que supersan la política de contraseñas del proyecto
 */

import { generateTempPassword, generateCompliantTempPassword } from '@server-utils/passwordGenerator.js';
import { validatePassword } from '@server-utils/passwordValidator.js';

describe('Módulo: Generador de contraseñas temporales (server)', () => {
  test('genera contraseña con la longitud solicitada', () => {
    expect(generateTempPassword(8)).toHaveLength(8);
    expect(generateTempPassword(12)).toHaveLength(12);
    expect(generateTempPassword(20)).toHaveLength(20);
  });

  test('usa la longitud por defecto (10) si no se especifica', () => {
    expect(generateTempPassword()).toHaveLength(10);
  });

  test('incluye al menos un carácter de cada grupo requerido', () => {
    // Generamos varias contraseñas para asegurar variabilidad
    const samples = Array.from({ length: 50 }, () => generateTempPassword(12));

    for (const pwd of samples) {
      expect(pwd).toMatch(/[A-Z]/); // mayúscula
      expect(pwd).toMatch(/[a-z]/); // minúscula
      expect(pwd).toMatch(/\d/);    // número
      expect(pwd).toMatch(/[!@#$%^&*+\-_-]/); // símbolo (chequear set usado por el módulo)
    }
  });

  test('mezcla el orden (no siempre empieza con mayúscula)', () => {
    // El módulo baraja los 4 caracteres garantizados, así que en una muestra
    // grande ninguna posición debería estar 100% dominada por un grupo.
    const samples = Array.from({ length: 100 }, () => generateTempPassword(10));
    const firstChars = new Set(samples.map(s => s[0]));
    // Debería ver variedad de tipos en la primera posición
    expect(firstChars.size).toBeGreaterThan(2);
  });

  test('produce contraseñas distintas en llamadas sucesivas (no determinista)', () => {
    const a = generateTempPassword(16);
    const b = generateTempPassword(16);
    const c = generateTempPassword(16);
    expect(a).not.toBe(b);
    expect(b).not.toBe(c);
  });

  describe('generateCompliantTempPassword', () => {
    test('devuelve una contraseña que supera la política del proyecto', () => {
      const { password, validation } = generateCompliantTempPassword({
        email: 'usuario@iglesia.app',
        fullName: 'Juan Perez',
      });
      expect(validation.isValid).toBe(true);
      expect(validatePassword(password, { email: 'usuario@iglesia.app' }).isValid).toBe(true);
    });

    test('respeta la longitud solicitada', () => {
      const { password } = generateCompliantTempPassword({}, { length: 14 });
      expect(password).toHaveLength(14);
    });

    test('no genera contraseñas repetidas', () => {
      const generated = new Set(
        Array.from({ length: 25 }, () => generateCompliantTempPassword({}).password)
      );
      expect(generated.size).toBe(25);
    });

    test('cumple la política para 200 contraseñas generadas', () => {
      for (let i = 0; i < 200; i++) {
        const { password, validation } = generateCompliantTempPassword({
          email: 'pastor@iglesia.app',
          fullName: 'Maria Gomez',
        });
        expect(validation.isValid).toBe(true);
        expect(password.length).toBeGreaterThanOrEqual(8);
      }
    });
  });
});