/**
 * Helper para resolver rutas absolutas en tests del servidor.
 *
 * Los utils del servidor viven en server/utils/*.js (CommonJS).
 * Los tests viven en tests/server/unit/utils/*.test.js (ESM via Vitest).
 *
 * Vitest reescribe `import.meta.url` durante la transformación, así que
 * `createRequire(import.meta.url)` no resuelve rutas relativas tradicionales.
 * Este helper calcula la raíz del repo y devuelve un `require` anclado a package.json.
 *
 * Uso:
 *   import { requireServer } from '../../_helpers/requireServer.js';
 *   const { validatePassword } = requireServer('utils/passwordValidator.js');
 */

import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
// helpers/_helpers/ → helpers/ → tests/server/unit/ → tests/server/ → tests/ → RAÍZ
const repoRoot = path.resolve(__filename, '../../../..');
const _require = createRequire(path.join(repoRoot, 'package.json'));

/**
 * Resuelve un módulo del servidor por ruta relativa a server/.
 * @param {string} relativePath - ej: 'utils/passwordValidator.js'
 * @returns el módulo requerido
 */
export function requireServer(relativePath) {
  return _require(path.join(repoRoot, 'server', relativePath));
}

export const _repoRoot = repoRoot;