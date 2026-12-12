/**
 * Tests del módulo: Users / Upload — uploadExcel middleware
 * Cubre: server/middleware/uploadExcel.js
 *
 * El módulo exporta `uploadExcel` (multer con fileFilter) y `importLimiter` (rate limit).
 * Testeamos:
 * - El fileFilter: rechazar mimetypes no permitidos
 * - El fileFilter: aceptar mimetypes de Excel
 * - La configuración de multer (límite 5MB)
 */

import { vi, describe, test, expect, beforeEach } from 'vitest';
import { nativeMock, nativeRequire } from '../../helpers/nativeMock.js';

// mockear multer para evitar inicialización real con diskStorage.
// NOTA: uploadExcel.js es CJS y usa `require` nativo, que `vi.mock` no
// intercepta; el stub se inyecta en `require.cache` antes de cargarlo.
// La resolución de 'multer' se hace desde el directorio del servidor para
// que la clave de caché coincida con la que usa uploadExcel.js.
const mockMulterInstance = {
  single: vi.fn(),
  array: vi.fn(),
};
const mockMulterFn = vi.fn(() => mockMulterInstance);
mockMulterFn.diskStorage = vi.fn(() => ({}));

const uploadExcelUrl = new URL('../../../../../server/middleware/uploadExcel.js', import.meta.url).href;
nativeMock(uploadExcelUrl, 'multer', mockMulterFn);

const { uploadExcel, importLimiter } = nativeRequire(uploadExcelUrl, './uploadExcel.js');
const multer = nativeRequire(uploadExcelUrl, 'multer');

describe('Módulo: Upload — uploadExcel middleware (server)', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  test('uploadExcel es una instancia de multer', () => {
    expect(uploadExcel).toBeDefined();
    expect(uploadExcel).toBe(mockMulterInstance);
  });

  test('llama a multer() con storage, fileFilter y limits.fileSize=5MB', () => {
    expect(multer).toHaveBeenCalled();
    const opts = multer.mock.calls[0][0];
    expect(opts.limits.fileSize).toBe(5 * 1024 * 1024);
    expect(opts.fileFilter).toBeTypeOf('function');
    expect(opts.storage).toBeDefined();
  });

  test('fileFilter acepta mimetypes Excel válidos', () => {
    const opts = multer.mock.calls[0][0];
    const fileFilter = opts.fileFilter;
    const cb = vi.fn();
    fileFilter({}, { mimetype: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }, cb);
    expect(cb).toHaveBeenCalledWith(null, true);
  });

  test('fileFilter acepta mimetype legacy .xls', () => {
    const opts = multer.mock.calls[0][0];
    const fileFilter = opts.fileFilter;
    const cb = vi.fn();
    fileFilter({}, { mimetype: 'application/vnd.ms-excel' }, cb);
    expect(cb).toHaveBeenCalledWith(null, true);
  });

  test('fileFilter rechaza mimetypes no permitidos con Error', () => {
    const opts = multer.mock.calls[0][0];
    const fileFilter = opts.fileFilter;
    const cb = vi.fn();
    fileFilter({}, { mimetype: 'text/csv' }, cb);
    expect(cb).toHaveBeenCalled();
    const args = cb.mock.calls[0];
    expect(args[0]).toBeInstanceOf(Error);
    expect(args[0].message).toMatch(/formato de archivo no soportado/i);
    expect(args[1]).toBe(false);
  });

  test('fileFilter rechaza application/pdf', () => {
    const opts = multer.mock.calls[0][0];
    const fileFilter = opts.fileFilter;
    const cb = vi.fn();
    fileFilter({}, { mimetype: 'application/pdf' }, cb);
    expect(cb.mock.calls[0][0]).toBeInstanceOf(Error);
  });

  test('importLimiter es una función (middleware de rate-limit)', () => {
    expect(importLimiter).toBeTypeOf('function');
  });
});