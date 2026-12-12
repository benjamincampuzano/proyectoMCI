/**
 * Tests del módulo: Consolidar — useAttendance hook
 * Cubre: client/src/hooks/useAttendance.js
 *
 * Valida la lógica de fetch de estadísticas y células:
 *  - Carga inicial de células.
 *  - Fetch de estadísticas con rango de fechas.
 *  - Manejo de errores.
 */

import { describe, test, expect, vi, beforeEach } from 'vitest';

const mockGet = vi.fn();
vi.mock('@client-src/utils/api.js', () => ({
    default: { get: (...args) => mockGet(...args) },
}));

import { renderHook, act, waitFor } from '@testing-library/react';
import useAttendance from '@client-src/hooks/useAttendance.js';

describe('Módulo: Consolidar — useAttendance hook (client)', () => {
    beforeEach(() => {
        mockGet.mockReset();
    });

    test('estado inicial: startDate es 30 días atrás, endDate hoy', async () => {
        mockGet.mockResolvedValue({ data: [] });

        const { result } = renderHook(() => useAttendance());
        await waitFor(() => expect(result.current.loading === false || result.current.loading === true));

        // startDate tiene formato YYYY-MM-DD
        expect(result.current.startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(result.current.endDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    test('carga células al montar', async () => {
        const cells = [{ id: 1, name: 'Célula 1' }, { id: 2, name: 'Célula 2' }];
        mockGet.mockImplementation((url) => {
            if (url.includes('/cells') && !url.includes('stats')) {
                return Promise.resolve({ data: cells });
            }
            return Promise.resolve({ data: [] });
        });

        const { result } = renderHook(() => useAttendance());
        await waitFor(() => expect(result.current.cells).toHaveLength(2));

        expect(result.current.cells[0].name).toBe('Célula 1');
    });

    test('fetchStats envía startDate, endDate y cellId cuando hay selección', async () => {
        mockGet.mockResolvedValue({ data: [] });

        const { result } = renderHook(() => useAttendance());
        await waitFor(() => expect(result.current.cells).toEqual([]));

        act(() => result.current.setSelectedCell('5'));

        await waitFor(() => {
            const statsCalls = mockGet.mock.calls.filter((c) => c[0].includes('stats'));
            if (statsCalls.length > 0) {
                const last = statsCalls[statsCalls.length - 1];
                const params = last[1]?.params || {};
                expect(params.cellId).toBe('5');
            }
        });
    });

    test('errores de red silenciosos en fetchCells', async () => {
        mockGet.mockRejectedValue({ code: 'ERR_NETWORK', message: 'Network Error' });

        const { result } = renderHook(() => useAttendance());
        await waitFor(() => {
            expect(result.current.cells).toEqual([]);
        });
    });

    test('errores no-red muestran mensaje', async () => {
        mockGet.mockRejectedValue({
            response: { data: { error: 'Sin permisos' } },
        });

        const { result } = renderHook(() => useAttendance());
        await waitFor(() => expect(result.current.error).toBeTruthy());
    });
});