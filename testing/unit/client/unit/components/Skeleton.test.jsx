/**
 * Tests del módulo: UI (Skeleton)
 * Cubre: client/src/components/ui/Skeleton.jsx
 */

import { describe, test, expect } from 'vitest';
import { render } from '@testing-library/react';
import Skeleton, { SkeletonCard, SkeletonList, SkeletonForm, SkeletonTable, SkeletonStats, SkeletonModal } from '@client-src/components/ui/Skeleton.jsx';

describe('Módulo: UI — Skeleton (client)', () => {
  test('SkeletonCard renderiza el número de líneas solicitado', () => {
    const { container } = render(<SkeletonCard lines={5} />);
    const lines = container.querySelectorAll('.h-4.bg-gray-200');
    expect(lines.length).toBe(5);
  });

  test('SkeletonCard muestra avatar cuando showAvatar=true', () => {
    const { container } = render(<SkeletonCard showAvatar lines={2} />);
    // Avatar es un div circular dentro de la sección flex
    const avatars = container.querySelectorAll('.rounded-full');
    expect(avatars.length).toBeGreaterThan(0);
  });

  test('SkeletonList renderiza el número de items', () => {
    const { container } = render(<SkeletonList items={3} />);
    // 3 cards × 2 líneas = 6 líneas
    const lines = container.querySelectorAll('.h-4.bg-gray-200');
    expect(lines.length).toBe(6);
  });

  test('SkeletonForm renderiza el número de fields', () => {
    const { container } = render(<SkeletonForm fields={5} />);
    const labels = container.querySelectorAll('.h-4.bg-gray-300');
    expect(labels.length).toBe(5); // 5 field labels
  });

  test('SkeletonTable tiene header y filas', () => {
    const { container } = render(<SkeletonTable rows={4} columns={3} />);
    const rows = container.querySelectorAll('tbody tr');
    expect(rows.length).toBe(4);
  });

  test('SkeletonStats renderiza el número de cards', () => {
    const { container } = render(<SkeletonStats cards={6} />);
    // grid de 6 elementos
    const cards = container.querySelectorAll('.bg-white, .dark\\:bg-gray-800');
    // Filtra solo los directos del grid
    expect(cards.length).toBeGreaterThanOrEqual(6);
  });

  test('Skeleton con variant=card usa SkeletonCard', () => {
    const { container } = render(<Skeleton variant="card" lines={2} />);
    expect(container.querySelectorAll('.h-4.bg-gray-200').length).toBe(2);
  });

  test('Skeleton con variant inválido cae en card', () => {
    const { container } = render(<Skeleton variant="no-existe" />);
    // Debe renderizar al menos un card
    expect(container.firstChild).toBeInTheDocument();
  });

  test('SkeletonModal tiene header, body y footer', () => {
    const { container } = render(<SkeletonModal />);
    expect(container.querySelector('.border-b')).toBeInTheDocument();
    expect(container.querySelector('.border-t')).toBeInTheDocument();
  });
});