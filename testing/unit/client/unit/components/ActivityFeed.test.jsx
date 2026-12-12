import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import ActivityFeed from '@client-src/components/dashboard/ActivityFeed.jsx';

describe('Dashboard — ActivityFeed (client)', () => {
    test('muestra mensaje vacío cuando no hay actividades', () => {
        render(<ActivityFeed activities={[]} />);
        expect(screen.getByText('No hay actividad registrada recientemente.')).toBeInTheDocument();
    });

    test('renderiza lista de actividades con usuario y descripción', () => {
        const mockActivities = [
            {
                id: 1,
                action: 'CREATE',
                entityType: 'GUEST',
                userName: 'Pastor Carlos',
                createdAt: new Date().toISOString(),
                details: { description: 'Registró a Juan Pérez' }
            },
            {
                id: 2,
                action: 'UPDATE',
                entityType: 'CELL',
                userName: 'Líder María',
                createdAt: new Date().toISOString(),
                details: { description: 'Actualizó reporte celular' }
            }
        ];

        render(<ActivityFeed activities={mockActivities} />);
        expect(screen.getByText('Pastor Carlos')).toBeInTheDocument();
        expect(screen.getByText('Registró a Juan Pérez')).toBeInTheDocument();
        expect(screen.getByText('Líder María')).toBeInTheDocument();
        expect(screen.getByText('Actualizó reporte celular')).toBeInTheDocument();
    });

    test('muestra skeletons en estado isLoading=true', () => {
        const { container } = render(<ActivityFeed isLoading={true} />);
        const pulses = container.querySelectorAll('.animate-pulse');
        expect(pulses.length).toBeGreaterThan(0);
    });
});
