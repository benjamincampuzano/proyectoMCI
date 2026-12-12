/**
 * Tests del módulo: Auth (cliente) - sesión
 * Cubre: client/src/hooks/useSessionTimeout.jsx
 *
 * Hook que maneja timeouts de sesión:
 * - Cierra sesión si el token JWT expira
 * - Cierra sesión tras 30 minutos de inactividad
 * - Advierte 5 minutos antes de la expiración con opción de extender
 *
 * Usamos fake timers de Vitest y validamos que llame a onLogout en el momento correcto.
 */

// Mock react-hot-toast a nivel de módulo (debe estar antes del import del hook)
import { vi } from 'vitest';

vi.mock('react-hot-toast', () => ({
  default: Object.assign(vi.fn(), {
    error: vi.fn(),
    success: vi.fn(),
    __es: vi.fn(),
    dismiss: vi.fn(),
  }),
}));

import { describe, test, expect, beforeEach, afterEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import useSessionTimeout from '@client-src/hooks/useSessionTimeout.jsx';
import { setAccessToken, clearAccessToken } from '@client-src/utils/api.js';

// Helper para crear un JWT-like token con `exp` dado (segundos desde epoch)
const makeToken = (payload) => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.signature`;
};

describe('Módulo: Auth — useSessionTimeout hook (client)', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    // El access token vive sólo en memoria (nunca en localStorage).
    clearAccessToken();
    localStorage.clear();
    vi.clearAllTimers();
  });

  test('no hace nada si no hay token en memoria', () => {
    const onLogout = vi.fn();
    renderHook(() => useSessionTimeout({ onLogout }));
    expect(onLogout).not.toHaveBeenCalled();
  });

  test('cierra sesión inmediatamente si el token ya expiró', () => {
    const onLogout = vi.fn();
    const exp = Math.floor(Date.now() / 1000) - 100; // hace 100 segundos
    setAccessToken(makeToken({ exp }));

    renderHook(() => useSessionTimeout({ onLogout }));

    expect(onLogout).toHaveBeenCalled();
  });

  test('configura timer de expiración basado en el token', () => {
    const onLogout = vi.fn();
    const onRefreshToken = vi.fn();
    const exp = Math.floor(Date.now() / 1000) + 3600; // 1 hora
    setAccessToken(makeToken({ exp }));

    vi.useFakeTimers();

    renderHook(() => useSessionTimeout({ onLogout, onRefreshToken }));

    expect(onLogout).not.toHaveBeenCalled();

    // Avanzamos 1 hora
    vi.advanceTimersByTime(3_600_000);
    expect(onLogout).toHaveBeenCalled();

    vi.useRealTimers();
  });

  test('extiende sesión al llamar a extendSession', async () => {
    const onLogout = vi.fn();
    const onRefreshToken = vi.fn().mockResolvedValue();

    const exp = Math.floor(Date.now() / 1000) + 600; // 10 min
    setAccessToken(makeToken({ exp }));

    const { result } = renderHook(() =>
      useSessionTimeout({ onLogout, onRefreshToken })
    );

    await result.current.extendSession();

    expect(onRefreshToken).toHaveBeenCalled();
  });
});