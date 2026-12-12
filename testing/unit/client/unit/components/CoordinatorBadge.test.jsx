/**
 * Tests del módulo: Coordinadores — CoordinatorBadge
 * Cubre: client/src/components/CoordinatorBadge.jsx
 */

import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import CoordinatorBadge from '@client-src/components/CoordinatorBadge.jsx';

describe('Módulo: Coordinadores — CoordinatorBadge (client)', () => {
    test('devuelve null si no hay coordinador', () => {
        const { container } = render(<CoordinatorBadge moduleCoordinator={null} moduleName="Ganar" />);
        expect(container.firstChild).toBeNull();
    });

    test('muestra el nombre del coordinador', () => {
        render(
            <CoordinatorBadge
                moduleCoordinator={{ id: 1, fullName: 'Juan Pérez' }}
                moduleName="Ganar"
            />,
        );
        expect(screen.getByText('Juan Pérez')).toBeInTheDocument();
    });

    test('muestra el label del módulo', () => {
        render(
            <CoordinatorBadge
                moduleCoordinator={{ id: 1, fullName: 'María' }}
                moduleName="Consolidar"
            />,
        );
        expect(screen.getByText(/Coordinador Consolidar/i)).toBeInTheDocument();
    });

    test('acepta moduleName con espacios', () => {
        render(
            <CoordinatorBadge
                moduleCoordinator={{ id: 1, fullName: 'Pedro' }}
                moduleName="Escuela de Artes"
            />,
        );
        expect(screen.getByText(/Coordinador Escuela de Artes/i)).toBeInTheDocument();
    });
});