import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import ChartCard from '@client-src/components/dashboard/ChartCard.jsx';

describe('Dashboard — ChartCard (client)', () => {
    test('renderiza título y contenido children', () => {
        render(
            <ChartCard title="Asistencia Dominical">
                <div data-testid="chart-content">Gráfico renderizado</div>
            </ChartCard>
        );
        expect(screen.getByText('Asistencia Dominical')).toBeInTheDocument();
        expect(screen.getByTestId('chart-content')).toBeInTheDocument();
    });

    test('muestra estado de carga cuando isLoading=true', () => {
        render(
            <ChartCard title="Métricas" isLoading={true}>
                <div>Contenido</div>
            </ChartCard>
        );
        expect(screen.getByText('Cargando métricas...')).toBeInTheDocument();
        expect(screen.queryByText('Contenido')).not.toBeInTheDocument();
    });

    test('muestra mensaje vacío cuando isEmpty=true', () => {
        render(
            <ChartCard
                title="Historial"
                isEmpty={true}
                emptyMessage="Sin registros para mostrar"
            >
                <div>Contenido</div>
            </ChartCard>
        );
        expect(screen.getByText('Sin registros para mostrar')).toBeInTheDocument();
        expect(screen.queryByText('Contenido')).not.toBeInTheDocument();
    });

    test('renderiza acción personalizada en la cabecera', () => {
        render(
            <ChartCard
                title="Con filtro"
                action={<button>Filtro</button>}
            >
                <div>Data</div>
            </ChartCard>
        );
        expect(screen.getByRole('button', { name: 'Filtro' })).toBeInTheDocument();
    });
});
