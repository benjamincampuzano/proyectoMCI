/**
 * Tests del módulo: UI (PageHeader)
 * Cubre: client/src/components/ui/PageHeader.jsx
 */

import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import PageHeader from '@client-src/components/ui/PageHeader.jsx';

describe('Módulo: UI — PageHeader (client)', () => {
  test('renderiza el título como h1', () => {
    render(<PageHeader title="Mi página" />);
    expect(screen.getByRole('heading', { name: /mi página/i, level: 1 })).toBeInTheDocument();
  });

  test('renderiza la descripción', () => {
    render(<PageHeader title="T" description="Una descripción útil" />);
    expect(screen.getByText('Una descripción útil')).toBeInTheDocument();
  });

  test('NO renderiza la descripción si no se pasa', () => {
    const { container } = render(<PageHeader title="T" />);
    const desc = container.querySelector('p');
    expect(desc).toBeNull();
  });

  test('renderiza la acción (elemento custom)', () => {
    render(
      <PageHeader
        title="T"
        action={<button>Acción</button>}
      />
    );
    expect(screen.getByRole('button', { name: /acción/i })).toBeInTheDocument();
  });
});