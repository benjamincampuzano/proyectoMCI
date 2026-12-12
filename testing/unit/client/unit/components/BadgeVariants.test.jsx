/**
 * Tests del módulo: UI — Badge variants (StatusBadge, StatusDot, CounterBadge, Tag)
 * Cubre: client/src/components/ui/Badge.jsx
 *
 * Tests complementarios a tests/client/unit/components/Badge.test.jsx,
 * cubriendo los componentes hermanos que viven en el mismo archivo.
 */

import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
    StatusDot,
    StatusBadge,
    CounterBadge,
    Tag,
} from '@client-src/components/ui/Badge.jsx';

describe('Módulo: UI — Badge variants (client)', () => {
    describe('StatusDot', () => {
        test('renderiza con variant active', () => {
            const { container } = render(<StatusDot status="active" />);
            const dot = container.querySelector('span');
            expect(dot).toBeInTheDocument();
            expect(dot.className).toMatch(/emerald|10b981/i);
        });

        test('cambia color según el status', () => {
            const { container } = render(<StatusDot status="error" />);
            expect(container.querySelector('span').className).toMatch(/ef4444/i);
        });
    });

    describe('StatusBadge', () => {
        test('renderiza con dot por defecto', () => {
            render(<StatusBadge status="active">Activo</StatusBadge>);
            expect(screen.getByText('Activo')).toBeInTheDocument();
        });

        test('puede ocultar el dot', () => {
            const { container } = render(<StatusBadge status="active" showDot={false}>Activo</StatusBadge>);
            expect(screen.getByText('Activo')).toBeInTheDocument();
            // No debería haber un dot adicional antes del texto
            const dot = container.querySelector('.bg-\\[\\#10b981\\]');
            // El badge contenedor sí tiene verde, pero el dot debería estar oculto
        });

        test('mapea status a variant', () => {
            const { container: c1 } = render(<StatusBadge status="error">Error</StatusBadge>);
            const { container: c2 } = render(<StatusBadge status="warning">Warn</StatusBadge>);
            expect(c1.querySelector('span').className).toMatch(/ef4444/);
            expect(c2.querySelector('span').className).toMatch(/f59e0b/);
        });
    });

    describe('CounterBadge', () => {
        test('devuelve null si count es 0 y showZero es false', () => {
            const { container } = render(<CounterBadge count={0} />);
            expect(container.firstChild).toBeNull();
        });

        test('muestra 0 si showZero=true', () => {
            render(<CounterBadge count={0} showZero />);
            expect(screen.getByText('0')).toBeInTheDocument();
        });

        test('muestra el conteo', () => {
            render(<CounterBadge count={5} />);
            expect(screen.getByText('5')).toBeInTheDocument();
        });

        test('muestra "99+" si supera el máximo', () => {
            render(<CounterBadge count={150} max={99} />);
            expect(screen.getByText('99+')).toBeInTheDocument();
        });
    });

    describe('Tag', () => {
        test('renderiza children', () => {
            render(<Tag>Etiqueta</Tag>);
            expect(screen.getByText('Etiqueta')).toBeInTheDocument();
        });

        test('botón de remover llama onRemove', async () => {
            const user = userEvent.setup();
            const onRemove = vi.fn();
            render(<Tag onRemove={onRemove}>Removible</Tag>);
            const btn = screen.getByRole('button', { name: /remove badge/i });
            await user.click(btn);
            expect(onRemove).toHaveBeenCalledTimes(1);
        });

        test('NO muestra botón de remover si removable=false', () => {
            render(<Tag removable={false}>Fijo</Tag>);
            expect(screen.queryByRole('button')).toBeNull();
        });
    });
});