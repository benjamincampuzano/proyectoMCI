/**
 * Tests del módulo: Escuela de Artes — ArtClassTable
 * Cubre: client/src/components/ArtClassTable.jsx
 */

import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ArtClassTable from '@client-src/components/ArtClassTable.jsx';

const baseClass = {
    id: 1,
    name: 'Guitarra Intermedio',
    description: 'Clase para nivel medio',
    schedule: 'Mar y Jue 18:00',
    duration: 90,
    enrollments: [],
    cost: 120000,
    professor: { fullName: 'Pedro Profesor' },
    coordinator: null,
};

describe('Módulo: Escuela de Artes — ArtClassTable (client)', () => {
    test('muestra mensaje de tabla vacía cuando no hay clases', () => {
        render(<ArtClassTable classes={[]} onSelect={vi.fn()} onDelete={vi.fn()} onEdit={vi.fn()} />);
        expect(screen.getByText(/no hay clases registradas/i)).toBeInTheDocument();
    });

    test('renderiza una fila por clase', () => {
        const classes = [
            baseClass,
            { ...baseClass, id: 2, name: 'Piano Básico' },
        ];
        render(<ArtClassTable classes={classes} onSelect={vi.fn()} onDelete={vi.fn()} onEdit={vi.fn()} />);
        expect(screen.getByText('Guitarra Intermedio')).toBeInTheDocument();
        expect(screen.getByText('Piano Básico')).toBeInTheDocument();
    });

    test('muestra horario y descripción', () => {
        render(<ArtClassTable classes={[baseClass]} onSelect={vi.fn()} onDelete={vi.fn()} onEdit={vi.fn()} />);
        expect(screen.getByText('Mar y Jue 18:00')).toBeInTheDocument();
        expect(screen.getByText('Clase para nivel medio')).toBeInTheDocument();
    });

    test('muestra duración formateada (horas)', () => {
        render(<ArtClassTable classes={[baseClass]} onSelect={vi.fn()} onDelete={vi.fn()} onEdit={vi.fn()} />);
        expect(screen.getByText(/1.5 h \/ Clase/i)).toBeInTheDocument();
    });

    test('muestra conteo de inscritos', () => {
        const cls = { ...baseClass, enrollments: [{ id: 1 }, { id: 2 }, { id: 3 }] };
        render(<ArtClassTable classes={[cls]} onSelect={vi.fn()} onDelete={vi.fn()} onEdit={vi.fn()} />);
        expect(screen.getByText('3')).toBeInTheDocument();
    });

    test('muestra costo formateado como moneda COP', () => {
        render(<ArtClassTable classes={[baseClass]} onSelect={vi.fn()} onDelete={vi.fn()} onEdit={vi.fn()} />);
        // formato es-CO COP
        const text = screen.getByText(/\$\s?120\.000|120\.000/);
        expect(text).toBeInTheDocument();
    });

    test('muestra "Sin Asignar" si no hay profesor', () => {
        const cls = { ...baseClass, professor: null };
        render(<ArtClassTable classes={[cls]} onSelect={vi.fn()} onDelete={vi.fn()} onEdit={vi.fn()} />);
        expect(screen.getByText(/sin asignar/i)).toBeInTheDocument();
    });

    test('muestra nombre del coordinador si existe', () => {
        const cls = {
            ...baseClass,
            coordinator: { fullName: 'Ana Coord' },
        };
        render(<ArtClassTable classes={[cls]} onSelect={vi.fn()} onDelete={vi.fn()} onEdit={vi.fn()} />);
        expect(screen.getByText('Ana Coord')).toBeInTheDocument();
    });

    test('botón "Ver" llama onSelect con el id', async () => {
        const user = userEvent.setup();
        const onSelect = vi.fn();
        render(<ArtClassTable classes={[baseClass]} onSelect={onSelect} onDelete={vi.fn()} onEdit={vi.fn()} />);
        await user.click(screen.getByTitle(/ver clase e inscribir/i));
        expect(onSelect).toHaveBeenCalledWith(1);
    });

    test('botones "Editar" y "Eliminar" se muestran solo si canModify=true', async () => {
        const user = userEvent.setup();
        const onEdit = vi.fn();
        const onDelete = vi.fn();
        const { rerender } = render(
            <ArtClassTable classes={[baseClass]} onSelect={vi.fn()} onDelete={onDelete} onEdit={onEdit} />,
        );
        // Sin canModify: NO debería haber botones de editar/eliminar
        expect(screen.queryByTitle(/editar información/i)).toBeNull();
        expect(screen.queryByTitle(/eliminar clase/i)).toBeNull();

        rerender(
            <ArtClassTable classes={[baseClass]} onSelect={vi.fn()} onDelete={onDelete} onEdit={onEdit} canModify />,
        );
        await user.click(screen.getByTitle(/editar información/i));
        await user.click(screen.getByTitle(/eliminar clase/i));
        expect(onEdit).toHaveBeenCalledWith(1);
        expect(onDelete).toHaveBeenCalled();
        expect(onDelete.mock.calls[0][1]).toBe(1);
    });
});