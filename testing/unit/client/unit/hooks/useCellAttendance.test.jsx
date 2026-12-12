/**
 * Tests del módulo: Enviar — useCellAttendance hook
 * Cubre: client/src/hooks/useCellAttendance.js
 */

import { describe, test, expect, vi, beforeEach } from 'vitest';

const mockGet = vi.fn();
const mockPost = vi.fn();
vi.mock('@client-src/utils/api.js', () => ({
    default: {
        get: (...args) => mockGet(...args),
        post: (...args) => mockPost(...args),
    },
}));

import { renderHook, waitFor } from '@testing-library/react';
import useCellAttendance from '@client-src/hooks/useCellAttendance.js';

describe('Módulo: Enviar — useCellAttendance hook (client)', () => {
    beforeEach(() => {
        mockGet.mockReset();
        mockPost.mockReset();
    });

    test('estado inicial: date es hoy, cells vacío', async () => {
        mockGet.mockResolvedValue({ data: [] });

        const { result } = renderHook(() => useCellAttendance());
        await waitFor(() => expect(result.current.cells).toEqual([]));

        expect(result.current.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(result.current.members).toEqual([]);
        expect(result.current.attendances).toEqual({});
    });

    test('selecciona primera célula automáticamente', async () => {
        mockGet.mockResolvedValue({
            data: [
                { id: 1, name: 'Célula A' },
                { id: 2, name: 'Célula B' },
            ],
        });

        const { result } = renderHook(() => useCellAttendance());
        await waitFor(() => expect(result.current.cells).toHaveLength(2));

        expect(result.current.selectedCell).toBe(1);
    });

    test('fetchCellMembers se dispara al tener selectedCell', async () => {
        mockGet.mockImplementation((url) => {
            if (url.includes('/members')) {
                return Promise.resolve({ data: [{ id: 100, fullName: 'Miembro 1' }] });
            }
            return Promise.resolve({ data: [{ id: 1, name: 'Célula A' }] });
        });

        const { result } = renderHook(() => useCellAttendance());
        await waitFor(() => expect(result.current.members).toHaveLength(1));

        expect(result.current.members[0].fullName).toBe('Miembro 1');
    });

    test('errores en fetchCells se manejan', async () => {
        mockGet.mockRejectedValue({ userMessage: 'Sin permisos' });

        const { result } = renderHook(() => useCellAttendance());
        await waitFor(() => expect(result.current.cells).toEqual([]));

        expect(result.current.error).toBe('Sin permisos');
    });
});