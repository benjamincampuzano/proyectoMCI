/**
 * Tests del módulo: UI (ErrorState)
 * Cubre: client/src/components/ui/ErrorState.jsx
 */

import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ErrorState from '@client-src/components/ui/ErrorState.jsx';

describe('Módulo: UI — ErrorState (client)', () => {
  test('muestra el título por defecto', () => {
    render(<ErrorState />);
    expect(screen.getByRole('heading', { name: /algo salió mal/i })).toBeInTheDocument();
  });

  test('muestra el título custom', () => {
    render(<ErrorState title="Error de red" />);
    expect(screen.getByRole('heading', { name: /error de red/i })).toBeInTheDocument();
  });

  test('muestra el mensaje custom', () => {
    render(<ErrorState message="No se pudo conectar" />);
    expect(screen.getByText('No se pudo conectar')).toBeInTheDocument();
  });

  test('muestra el detalle técnico si se pasa', () => {
    render(<ErrorState technicalDetail="TypeError: x is not a function" />);
    expect(screen.getByText(/TypeError/)).toBeInTheDocument();
  });

  test('NO muestra el botón Reintentar sin onRetry', () => {
    render(<ErrorState />);
    expect(screen.queryByRole('button', { name: /reintentar/i })).not.toBeInTheDocument();
  });

  test('muestra y ejecuta el botón Reintentar cuando hay onRetry', async () => {
    const onRetry = vi.fn();
    const user = userEvent.setup();
    render(<ErrorState onRetry={onRetry} />);
    const btn = screen.getByRole('button', { name: /reintentar/i });
    await user.click(btn);
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});