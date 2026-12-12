/**
 * Tests del módulo: UI (Toast)
 * Cubre: client/src/components/ui/Toast.jsx
 *
 * Verifica el sistema de Toasts:
 * - useToast lanza error fuera de un ToastProvider
 * - ToastProvider expone métodos success/error/warning/info/loading
 * - Alert renderiza tipo y mensaje
 */

import { describe, test, expect, vi } from 'vitest';
import { render, screen, renderHook, act } from '@testing-library/react';
import ToastProvider, { useToast, Alert, InlineAlert } from '@client-src/components/ui/Toast.jsx';

describe('Módulo: UI — Toast (client)', () => {
  describe('useToast hook', () => {
    test('lanza error si se usa fuera de ToastProvider', () => {
      // Silenciar console.error temporalmente
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => renderHook(() => useToast())).toThrow(/ToastProvider/);
      spy.mockRestore();
    });

    test('devuelve los métodos del provider', () => {
      const wrapper = ({ children }) => <ToastProvider>{children}</ToastProvider>;
      const { result } = renderHook(() => useToast(), { wrapper });

      expect(typeof result.current.success).toBe('function');
      expect(typeof result.current.error).toBe('function');
      expect(typeof result.current.warning).toBe('function');
      expect(typeof result.current.info).toBe('function');
      expect(typeof result.current.loading).toBe('function');
      expect(typeof result.current.remove).toBe('function');
      expect(typeof result.current.clear).toBe('function');
    });
  });

  describe('ToastProvider', () => {
    test('muestra el toast cuando se llama a success()', () => {
      const wrapper = ({ children }) => <ToastProvider>{children}</ToastProvider>;
      const { result } = renderHook(() => useToast(), { wrapper });

      act(() => {
        result.current.success('Operación exitosa');
      });

      expect(screen.getByText('Operación exitosa')).toBeInTheDocument();
    });

    test('muestra el toast de error', () => {
      const wrapper = ({ children }) => <ToastProvider>{children}</ToastProvider>;
      const { result } = renderHook(() => useToast(), { wrapper });

      act(() => {
        result.current.error('Algo falló');
      });

      expect(screen.getByText('Algo falló')).toBeInTheDocument();
    });

    test('clearAllToasts limpia todos los toasts', () => {
      const wrapper = ({ children }) => <ToastProvider>{children}</ToastProvider>;
      const { result } = renderHook(() => useToast(), { wrapper });

      act(() => {
        result.current.info('Mensaje 1');
        result.current.info('Mensaje 2');
      });

      act(() => {
        result.current.clear();
      });

      expect(screen.queryByText('Mensaje 1')).not.toBeInTheDocument();
      expect(screen.queryByText('Mensaje 2')).not.toBeInTheDocument();
    });
  });

  describe('Alert', () => {
    test('renderiza el mensaje', () => {
      render(<Alert type="info" message="Mensaje" />);
      expect(screen.getByText('Mensaje')).toBeInTheDocument();
    });

    test('muestra el botón dismiss cuando dismissible=true', async () => {
      const onDismiss = vi.fn();
      const user = (await import('@testing-library/user-event')).default.setup();
      render(<Alert type="info" message="M" dismissible onDismiss={onDismiss} />);
      await user.click(screen.getByLabelText('Dismiss alert'));
      expect(onDismiss).toHaveBeenCalled();
    });

    test('aplica clases según tipo (success)', () => {
      const { container } = render(<Alert type="success" message="OK" />);
      expect(container.firstChild.className).toContain('bg-[rgba(16,185,129');
    });
  });

  describe('InlineAlert', () => {
    test('renderiza el mensaje inline', () => {
      render(<InlineAlert type="warning" message="Atención" />);
      expect(screen.getByText('Atención')).toBeInTheDocument();
    });
  });
});