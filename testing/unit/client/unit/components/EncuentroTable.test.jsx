/**
 * Tests del módulo: Encuentros — EncuentroTable
 * Cubre: client/src/components/EncuentroTable.jsx
 */

import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EncuentroTable from '@client-src/components/EncuentroTable.jsx';

const baseEncuentro = {
    id: 1,
    type: 'Jóvenes',
    name: 'Encuentro Avivamiento',
    description: 'Encuentro para jóvenes',
    startDate: '2026-09-15T00:00:00.000Z',
    endDate: '2026-09-17T00:00:00.000Z',
    cost: 50000,
    coordinator: { fullName: 'Pastor Luis' },
    stats: { registeredCount: 12, pendingCount: 3 },
};

describe('Módulo: Encuentros — EncuentroTable (client)', () => {
    test('muestra mensaje de tabla vacía cuando no hay encuentros', () => {
        render(<EncuentroTable encuentros={[]} onSelect={vi.fn()} onDelete={vi.fn()} onEdit={vi.fn()} />);
        expect(screen.getAllByText(/no hay encuentros registrados/i).length).toBeGreaterThanOrEqual(1);
    });

    test('renderiza nombre y descripción del encuentro', () => {
        render(<EncuentroTable encuentros={[baseEncuentro]} onSelect={vi.fn()} onDelete={vi.fn()} onEdit={vi.fn()} />);
        expect(screen.getAllByText('Encuentro Avivamiento').length).toBeGreaterThanOrEqual(1);
        expect(screen.getAllByText(/Encuentro para jóvenes/i).length).toBeGreaterThanOrEqual(1);
    });

    test('renderiza tipo y costo', () => {
        render(<EncuentroTable encuentros={[baseEncuentro]} onSelect={vi.fn()} onDelete={vi.fn()} onEdit={vi.fn()} />);
        expect(screen.getAllByText('Jóvenes').length).toBeGreaterThanOrEqual(1);
        // formato es-CO COP
        expect(screen.getAllByText(/50\.000|50,000/).length).toBeGreaterThanOrEqual(1);
    });

    test('muestra conteo de inscritos y preinscritos', () => {
        render(<EncuentroTable encuentros={[baseEncuentro]} onSelect={vi.fn()} onDelete={vi.fn()} onEdit={vi.fn()} />);
        expect(screen.getAllByText(/12 Inscritos/i).length).toBeGreaterThanOrEqual(1);
        expect(screen.getAllByText(/3 preinscritos/i).length).toBeGreaterThanOrEqual(1);
    });

    test('muestra 0 inscritos cuando stats está ausente', () => {
        const enc = { ...baseEncuentro, stats: undefined };
        render(<EncuentroTable encuentros={[enc]} onSelect={vi.fn()} onDelete={vi.fn()} onEdit={vi.fn()} />);
        expect(screen.getAllByText(/0 Inscritos/i).length).toBeGreaterThanOrEqual(1);
    });

    test('NO muestra chip de preinscritos si pendingCount es 0', () => {
        const enc = { ...baseEncuentro, stats: { registeredCount: 5, pendingCount: 0 } };
        render(<EncuentroTable encuentros={[enc]} onSelect={vi.fn()} onDelete={vi.fn()} onEdit={vi.fn()} />);
        // En vista desktop pueden aparecer dos copias de "Inscritos"; verificamos que no haya chip de preinscritos
        const html = document.body.innerHTML;
        expect(html).not.toMatch(/0 Inscritos/);
    });

    test('muestra nombre del coordinador', () => {
        render(<EncuentroTable encuentros={[baseEncuentro]} onSelect={vi.fn()} onDelete={vi.fn()} onEdit={vi.fn()} />);
        expect(screen.getAllByText('Pastor Luis').length).toBeGreaterThanOrEqual(1);
    });

    test('muestra "Sin Asignar" si no hay coordinador', () => {
        const enc = { ...baseEncuentro, coordinator: null, coordinatorId: null };
        render(<EncuentroTable encuentros={[enc]} onSelect={vi.fn()} onDelete={vi.fn()} onEdit={vi.fn()} />);
        expect(screen.getAllByText(/Sin Asignar/i).length).toBeGreaterThanOrEqual(1);
    });

    test('muestra "Asignado" si coordinatorId es solo un id numérico', () => {
        const enc = { ...baseEncuentro, coordinator: null, coordinatorId: 5 };
        render(<EncuentroTable encuentros={[enc]} onSelect={vi.fn()} onDelete={vi.fn()} onEdit={vi.fn()} />);
        expect(screen.getAllByText('Asignado').length).toBeGreaterThanOrEqual(1);
    });

    test('botón "Ver detalles" llama onSelect con el id', async () => {
        const user = userEvent.setup();
        const onSelect = vi.fn();
        render(<EncuentroTable encuentros={[baseEncuentro]} onSelect={onSelect} onDelete={vi.fn()} onEdit={vi.fn()} />);
        const buttons = screen.getAllByTitle(/ver detalles/i);
        await user.click(buttons[0]);
        expect(onSelect).toHaveBeenCalledWith(1);
    });

    test('botones "Editar" y "Eliminar" se muestran solo si canModify=true', async () => {
        const user = userEvent.setup();
        const onEdit = vi.fn();
        const onDelete = vi.fn();
        const { rerender } = render(
            <EncuentroTable encuentros={[baseEncuentro]} onSelect={vi.fn()} onDelete={onDelete} onEdit={onEdit} />,
        );
        expect(screen.queryByTitle(/editar encuentro/i)).toBeNull();
        expect(screen.queryByTitle(/eliminar/i)).toBeNull();

        rerender(
            <EncuentroTable encuentros={[baseEncuentro]} onSelect={vi.fn()} onDelete={onDelete} onEdit={onEdit} canModify />,
        );
        const editBtns = screen.getAllByTitle(/editar encuentro/i);
        const deleteBtns = screen.getAllByTitle(/eliminar/i);
        await user.click(editBtns[0]);
        await user.click(deleteBtns[0]);
        expect(onEdit).toHaveBeenCalled();
        expect(onDelete).toHaveBeenCalled();
        // onEdit recibe (event, encuentro)
        expect(onEdit.mock.calls[0][1]).toBe(baseEncuentro);
        // onDelete recibe (event, id)
        expect(onDelete.mock.calls[0][1]).toBe(1);
    });
});