/**
 * Tests del módulo: Ganar / Discipular
 * Cubre: server/utils/passwordValidator.js
 *
 * Valida contraseñas según las reglas de seguridad del proyecto:
 * - Mínimo 8 caracteres
 * - Mayúsculas + minúsculas + números + símbolos
 * - No contener contraseñas comunes
 * - No contener partes del email o nombre del usuario
 */

// El módulo exporta vía CommonJS (require)
import { validatePassword } from '@server-utils/passwordValidator.js';

describe('Módulo: Validación de contraseñas (server)', () => {
  describe('validatePassword - casos de fallo', () => {
    test('rechaza contraseña vacía o nula', () => {
      expect(validatePassword('')).toEqual({ isValid: false, message: 'La contraseña es obligatoria' });
      expect(validatePassword(null)).toEqual({ isValid: false, message: 'La contraseña es obligatoria' });
      expect(validatePassword(undefined)).toEqual({ isValid: false, message: 'La contraseña es obligatoria' });
    });

    test('rechaza contraseñas con menos de 8 caracteres', () => {
      const r = validatePassword('Ab1!');
      expect(r.isValid).toBe(false);
      expect(r.message).toMatch(/8 caracteres/);
    });

    test('rechaza contraseñas que no cumplen combinación mayús/minusc/número/símbolo', () => {
      const r = validatePassword('todominusculas1'); // falta mayúscula y símbolo
      expect(r.isValid).toBe(false);
      expect(r.message).toMatch(/mayúsculas/);
    });

    test('rechaza contraseñas del diccionario común', () => {
      const r = validatePassword('Password1!');
      expect(r.isValid).toBe(false);
      expect(r.message).toMatch(/común/);
    });

    test('rechaza si contiene parte del email del usuario', () => {
      const r = validatePassword('Juanito123!', { email: 'juanito@example.com' });
      expect(r.isValid).toBe(false);
      expect(r.message).toMatch(/correo electrónico/);
    });

    test('rechaza si contiene parte del nombre del usuario', () => {
      const r = validatePassword('Marisol2025!', { fullName: 'Marisol Pérez' });
      expect(r.isValid).toBe(false);
      expect(r.message).toMatch(/nombre/);
    });
  });

  describe('validatePassword - casos válidos', () => {
    test('acepta contraseña robusta con todos los requisitos', () => {
      const r = validatePassword('C0mpl3j@Segur4');
      expect(r.isValid).toBe(true);
      expect(r.message).toBe('Contraseña válida');
    });

    test('ignora partes del email menores a 4 caracteres', () => {
      const r = validatePassword('C0mpl3j@Segur4', { email: 'ab@x.com' });
      expect(r.isValid).toBe(true);
    });
  });
});