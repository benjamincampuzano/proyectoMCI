import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CollapsiblePanel from '@client-src/components/dashboard/CollapsiblePanel.jsx';

describe('Dashboard — CollapsiblePanel (client)', () => {
    test('inicia cerrado por defecto y muestra contenido al hacer click', async () => {
        const user = userEvent.setup();
        render(
            <CollapsiblePanel title="Detalles Avanzados">
                <div>Contenido secreto</div>
            </CollapsiblePanel>
        );

        expect(screen.getByText('Detalles Avanzados')).toBeInTheDocument();
        expect(screen.queryByText('Contenido secreto')).not.toBeInTheDocument();

        const trigger = screen.getByRole('button');
        await user.click(trigger);

        expect(screen.getByText('Contenido secreto')).toBeInTheDocument();

        // Cerrar de nuevo
        await user.click(trigger);
        expect(screen.queryByText('Contenido secreto')).not.toBeInTheDocument();
    });

    test('inicia abierto si defaultOpen=true', () => {
        render(
            <CollapsiblePanel title="Panel Abierto" defaultOpen={true}>
                <div>Visible inmediatamente</div>
            </CollapsiblePanel>
        );

        expect(screen.getByText('Visible inmediatamente')).toBeInTheDocument();
    });

    test('renderiza badge si es provisto', () => {
        render(
            <CollapsiblePanel title="Tareas" badge="5 pendientes">
                <div>Lista</div>
            </CollapsiblePanel>
        );

        expect(screen.getByText('5 pendientes')).toBeInTheDocument();
    });
});
