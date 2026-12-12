import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StatCard from '@client-src/components/dashboard/StatCard.jsx';

const MockIcon = () => <span data-testid="mock-icon">Icon</span>;

describe('Dashboard — StatCard (client)', () => {
    test('renderiza título y valor correctamente', () => {
        render(<StatCard title="Invitados" value={120} />);
        expect(screen.getByText('Invitados')).toBeInTheDocument();
        expect(screen.getByText('120')).toBeInTheDocument();
    });

    test('renderiza icono y subtítulo', () => {
        render(
            <StatCard
                title="Células"
                value="25"
                icon={MockIcon}
                subtitle="Red Norte"
            />
        );
        expect(screen.getByText('Células')).toBeInTheDocument();
        expect(screen.getByText('25')).toBeInTheDocument();
        expect(screen.getByText('Red Norte')).toBeInTheDocument();
        expect(screen.getByTestId('mock-icon')).toBeInTheDocument();
    });

    test('renderiza indicador de tendencia positiva', () => {
        render(
            <StatCard
                title="Conversión"
                value="25%"
                trend={{ value: '15%', positive: true }}
            />
        );
        expect(screen.getByText('+15%')).toBeInTheDocument();
    });

    test('ejecuta onClick al hacer click cuando es interactivo', async () => {
        const handleClick = vi.fn();
        const user = userEvent.setup();
        render(<StatCard title="Clickable" value={10} onClick={handleClick} />);

        const card = screen.getByRole('button');
        await user.click(card);
        expect(handleClick).toHaveBeenCalledTimes(1);
    });
});
