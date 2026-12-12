/**
 * Tests del módulo: Gestión de usuarios (importación masiva)
 * Cubre: server/utils/excelValidator.js
 *
 * Verifica las reglas de validación de filas del Excel de importación masiva:
 * - Email y nombre obligatorios
 * - Formato de email, teléfono, fecha
 * - Valores válidos para sexo, tipo doc, estado civil, rol
 * - Detección de duplicados en el mismo lote (email, teléfono, documento)
 */

import {
  validateExcelHeaders,
  validateRow,
  EXPECTED_HEADERS,
  HEADER_LABELS,
} from '@server-utils/excelValidator.js';

const emptyUserMap = () => ({ email: new Set(), phone: new Set(), document: new Set() });

const validRow = () => ({
  fullName: 'Juan Pérez',
  email: 'juan@example.com',
  phone: '+57 300 1234567',
  sex: 'HOMBRE',
  documentType: 'CC',
  documentNumber: '1234567890',
  birthDate: '1990-05-15',
  address: 'Calle 1',
  city: 'Bogotá',
  neighborhood: 'Centro',
  maritalStatus: 'SOLTERO',
  network: 'HOMBRES',
  role: 'DISCIPULO',
});

describe('Módulo: Gestión de usuarios — Validador de Excel (server)', () => {
  describe('validateExcelHeaders', () => {
    test('rechaza array vacío o null', () => {
      expect(validateExcelHeaders([]).valid).toBe(false);
      expect(validateExcelHeaders(null).valid).toBe(false);
    });

    test('rechaza si la primera columna no es fullName', () => {
      const result = validateExcelHeaders(['email', 'fullName']);
      expect(result.valid).toBe(false);
      expect(result.error).toMatch(/Nombre Completo/);
    });

    test('acepta headers que empiezan con fullName', () => {
      const result = validateExcelHeaders(['fullName', 'email']);
      expect(result.valid).toBe(true);
    });

    test('acepta espacios en el primer header (se trimea)', () => {
      const result = validateExcelHeaders(['  fullName  ', 'email']);
      expect(result.valid).toBe(true);
    });
  });

  describe('validateRow - campos obligatorios', () => {
    test('rechaza fila sin nombre', () => {
      const r = validateRow({ ...validRow(), fullName: '' }, 2, emptyUserMap());
      expect(r.valid).toBe(false);
      expect(r.errors[0]).toMatch(/nombre completo es obligatorio/);
    });

    test('rechaza fila sin email', () => {
      const r = validateRow({ ...validRow(), email: '' }, 2, emptyUserMap());
      expect(r.valid).toBe(false);
      expect(r.errors.some(e => /correo/.test(e))).toBe(true);
    });

    test('rechaza email con formato inválido', () => {
      const r = validateRow({ ...validRow(), email: 'no-es-email' }, 2, emptyUserMap());
      expect(r.valid).toBe(false);
      expect(r.errors[0]).toMatch(/formato válido/);
    });
  });

  describe('validateRow - duplicados en el lote', () => {
    test('detecta email duplicado', () => {
      const map = emptyUserMap();
      map.email.add('juan@example.com');
      const r = validateRow(validRow(), 2, map);
      expect(r.valid).toBe(false);
      expect(r.errors.some(e => /ya está registrado/.test(e))).toBe(true);
    });

    test('detecta teléfono duplicado', () => {
      const map = emptyUserMap();
      map.phone.add('+57 300 1234567');
      const r = validateRow(validRow(), 2, map);
      expect(r.valid).toBe(false);
      expect(r.errors.some(e => /teléfono/.test(e))).toBe(true);
    });

    test('detecta documento duplicado', () => {
      const map = emptyUserMap();
      map.document.add('CC_1234567890');
      const r = validateRow(validRow(), 2, map);
      expect(r.valid).toBe(false);
      expect(r.errors.some(e => /documento/.test(e))).toBe(true);
    });

    test('registra el email procesado en el userMap para validar filas siguientes', () => {
      const map = emptyUserMap();
      const r = validateRow(validRow(), 2, map);
      expect(r.valid).toBe(true);
      expect(map.email.has('juan@example.com')).toBe(true);
    });
  });

  describe('validateRow - valores categóricos', () => {
    test('rechaza sexo fuera del enum', () => {
      const r = validateRow({ ...validRow(), sex: 'OTRO' }, 2, emptyUserMap());
      expect(r.valid).toBe(false);
      expect(r.errors.some(e => /sexo/.test(e))).toBe(true);
    });

    test('rechaza tipo de documento inválido', () => {
      const r = validateRow({ ...validRow(), documentType: 'PASAPORTE' }, 2, emptyUserMap());
      expect(r.valid).toBe(false);
      expect(r.errors.some(e => /documento inválido/.test(e))).toBe(true);
    });

    test('requiere número de documento si se especifica el tipo', () => {
      const r = validateRow({ ...validRow(), documentNumber: '' }, 2, emptyUserMap());
      expect(r.valid).toBe(false);
      expect(r.errors.some(e => /número es obligatorio/.test(e))).toBe(true);
    });

    test('rechaza fecha con formato incorrecto', () => {
      const r = validateRow({ ...validRow(), birthDate: '15/05/1990' }, 2, emptyUserMap());
      expect(r.valid).toBe(false);
      expect(r.errors.some(e => /YYYY-MM-DD/.test(e))).toBe(true);
    });

    test('rechaza estado civil inválido', () => {
      const r = validateRow({ ...validRow(), maritalStatus: 'COMPROMETIDO' }, 2, emptyUserMap());
      expect(r.valid).toBe(false);
      expect(r.errors.some(e => /Estado civil/.test(e))).toBe(true);
    });

    test('rechaza rol fuera de DISCIPULO/LIDER_CELULA', () => {
      const r = validateRow({ ...validRow(), role: 'PASTOR' }, 2, emptyUserMap());
      expect(r.valid).toBe(false);
      expect(r.errors.some(e => /Rol inválido/.test(e))).toBe(true);
    });
  });

  describe('validateRow - fila válida', () => {
    test('devuelve datos normalizados en minúsculas', () => {
      const r = validateRow(validRow(), 2, emptyUserMap());
      expect(r.valid).toBe(true);
      expect(r.data.email).toBe('juan@example.com');
      expect(r.data.sex).toBe('HOMBRE');
      expect(r.data.network).toBe('HOMBRES');
      expect(r.data.role).toBe('DISCIPULO');
    });

    test('tolera campos opcionales vacíos', () => {
      const minimal = {
        fullName: 'Ana López',
        email: 'ana@example.com',
      };
      const r = validateRow(minimal, 2, emptyUserMap());
      expect(r.valid).toBe(true);
    });
  });

  describe('constantes exportadas', () => {
    test('EXPECTED_HEADERS lista todas las columnas esperadas', () => {
      expect(EXPECTED_HEADERS).toContain('fullName');
      expect(EXPECTED_HEADERS).toContain('email');
      expect(EXPECTED_HEADERS.length).toBeGreaterThanOrEqual(10);
    });

    test('HEADER_LABELS tiene etiqueta en español para cada header', () => {
      for (const h of EXPECTED_HEADERS) {
        expect(HEADER_LABELS[h]).toBeTruthy();
      }
    });
  });
});