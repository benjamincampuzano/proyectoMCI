/**
 * Tests del módulo: UI (Card)
 * Cubre: client/src/components/ui/Card.jsx
 */

import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Card from '@client-src/components/ui/Card.jsx';

describe('Módulo: UI — Card (client)', () => {
  test('renderiza children', () => {
    render(<Card>Contenido de la tarjeta</Card>);
    expect(screen.getByText('Contenido de la tarjeta')).toBeInTheDocument();
  });

  test('renderiza el título cuando se pasa', () => {
    render(<Card title="Mi título">Body</Card>);
    expect(screen.getByRole('heading', { name: /mi título/i })).toBeInTheDocument();
  });

  test('renderiza la acción cuando se pasa', () => {
    render(
      <Card title="T" action={<button>Save</button>}>
        Body
      </Card>
    );
    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
  });

  test('NO renderiza el header si no hay title ni action', () => {
    const { container } = render(<Card>Body</Card>);
    // El contenedor tiene solo el wrapper interno del body
    const heading = container.querySelector('h3');
    expect(heading).toBeNull();
  });

  test('aplica variant elevated', () => {
    const { container } = render(<Card variant="elevated">x</Card>);
    expect(container.firstChild.className).toContain('shadow-[rgba(0,0,0,0.4)_0px_2px_4px]');
  });
});