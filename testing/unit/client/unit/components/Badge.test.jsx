/**
 * Tests del módulo: UI (Badge)
 * Cubre: client/src/components/ui/Badge.jsx
 */

import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Badge, { StatusDot, StatusBadge, CounterBadge, Tag } from '@client-src/components/ui/Badge.jsx';

describe('Módulo: UI — Badge (client)', () => {
  describe('Badge', () => {
    test('renderiza children', () => {
      render(<Badge>Hola</Badge>);
      expect(screen.getByText('Hola')).toBeInTheDocument();
    });

    test('acepta variant custom', () => {
      const { container } = render(<Badge variant="success">OK</Badge>);
      // El variant debe estar en las clases
      const span = container.querySelector('span');
      expect(span.className).toMatch(/bg-\[#10b981\]/);
    });

    test('muestra botón de remover cuando removable=true', () => {
      render(<Badge removable onRemove={() => {}}>Tag</Badge>);
      expect(screen.getByLabelText('Remove badge')).toBeInTheDocument();
    });

    test('llama onRemove al hacer click en el botón', async () => {
      const onRemove = vi.fn();
      const user = (await import('@testing-library/user-event')).default.setup();
      render(<Badge removable onRemove={onRemove}>Tag</Badge>);
      await user.click(screen.getByLabelText('Remove badge'));
      expect(onRemove).toHaveBeenCalled();
    });
  });

  describe('StatusDot', () => {
    test('renderiza un span', () => {
      const { container } = render(<StatusDot status="active" />);
      const span = container.querySelector('span');
      expect(span).toBeInTheDocument();
      expect(span.className).toContain('bg-[#10b981]');
    });

    test('cambia color según status', () => {
      const { container } = render(<StatusDot status="error" />);
      expect(container.querySelector('span').className).toContain('bg-[#ef4444]');
    });
  });

  describe('CounterBadge', () => {
    test('no renderiza nada cuando count=0 y showZero=false', () => {
      const { container } = render(<CounterBadge count={0} />);
      expect(container.firstChild).toBeNull();
    });

    test('renderiza el contador cuando count > 0', () => {
      render(<CounterBadge count={5} />);
      expect(screen.getByText('5')).toBeInTheDocument();
    });

    test('muestra max+ cuando supera el máximo', () => {
      render(<CounterBadge count={200} max={99} />);
      expect(screen.getByText('99+')).toBeInTheDocument();
    });

    test('renderiza 0 si showZero=true', () => {
      render(<CounterBadge count={0} showZero />);
      expect(screen.getByText('0')).toBeInTheDocument();
    });
  });

  describe('Tag', () => {
    test('muestra el texto y es removible por defecto', () => {
      const onRemove = vi.fn();
      render(<Tag onRemove={onRemove}>Etiqueta</Tag>);
      expect(screen.getByText('Etiqueta')).toBeInTheDocument();
      expect(screen.getByLabelText('Remove badge')).toBeInTheDocument();
    });

    test('NO es removible cuando removable=false', () => {
      render(<Tag removable={false}>Tag</Tag>);
      expect(screen.queryByLabelText('Remove badge')).not.toBeInTheDocument();
    });
  });

  describe('StatusBadge', () => {
    test('renderiza con un dot y texto', () => {
      render(<StatusBadge status="active">Activo</StatusBadge>);
      expect(screen.getByText('Activo')).toBeInTheDocument();
    });
  });
});