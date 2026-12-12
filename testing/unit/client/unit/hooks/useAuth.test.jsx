/**
 * Tests del módulo: Auth (cliente)
 * Cubre: client/src/hooks/useAuth.js
 *
 * useAuth es un wrapper simple sobre useContext(AuthContext).
 * Testeamos que devuelva el valor del Provider que lo envuelve.
 */

import { describe, test, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useAuth } from '@client-src/hooks/useAuth.js';
import { AuthContext } from '@client-src/context/AuthContext.jsx';

describe('Módulo: Auth — useAuth hook (client)', () => {
  test('devuelve el valor del AuthContext', () => {
    const contextValue = {
      user: { id: 1, name: 'Test', roles: ['ADMIN'] },
      login: vi.fn(),
      logout: vi.fn(),
    };

    const wrapper = ({ children }) => (
      <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
    );

    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current).toBe(contextValue);
    expect(result.current.user.id).toBe(1);
    expect(typeof result.current.login).toBe('function');
  });
});
