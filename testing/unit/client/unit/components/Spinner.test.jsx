/**
 * Tests del módulo: UI (Spinner)
 * Cubre: client/src/components/ui/Spinner.jsx
 */

import { describe, test, expect } from 'vitest';
import { render } from '@testing-library/react';
import Spinner from '@client-src/components/ui/Spinner.jsx';

describe('Módulo: UI — Spinner (client)', () => {
  test('renderiza un div por defecto', () => {
    const { container } = render(<Spinner />);
    const div = container.firstChild;
    expect(div.tagName).toBe('DIV');
    expect(div.className).toContain('animate-spin');
  });

  test('variant dots renderiza 3 hijos', () => {
    const { container } = render(<Spinner variant="dots" />);
    // Hay 3 dots animados
    const dots = container.querySelectorAll('.animate-pulse');
    expect(dots.length).toBe(3);
  });

  test('variant bounce renderiza 3 hijos', () => {
    const { container } = render(<Spinner variant="bounce" />);
    const dots = container.querySelectorAll('.animate-bounce');
    expect(dots.length).toBe(3);
  });

  test('variant wave renderiza 4 hijos', () => {
    const { container } = render(<Spinner variant="wave" />);
    // wave usa animation inline, no animate-*
    const bars = container.querySelectorAll('div[style*="animation"]');
    expect(bars.length).toBeGreaterThanOrEqual(4);
  });

  test('aplica tamaño lg', () => {
    const { container } = render(<Spinner size="lg" />);
    expect(container.firstChild.className).toContain('w-8');
  });

  test('aplica color success', () => {
    const { container } = render(<Spinner color="success" />);
    expect(container.firstChild.className).toContain('text-[#10b981]');
  });
});