/**
 * Tests del módulo: Coordinadores — useCoordinatorManagement hook
 * Cubre: client/src/hooks/useCoordinatorManagement.js
 *
 * Test de integración ligero que mockea api.js para verificar
 * que el hook:
 *  - Carga coordinadores, sub-coordinadores y tesoreros al montar.
 *  - Cambia correctamente los datos del módulo activo.
 *  - Maneja errores sin romper.
 */

import { describe, test, expect, vi, beforeEach } from 'vitest';

vi.mock('react-hot-toast', () => ({
    default: Object.assign(vi.fn(), {
        error: vi.fn(),
        success: vi.fn(),
    }),
}));

const mockGet = vi.fn();
vi.mock('@client-src/utils/api.js', () => ({
    default: { get: (...args) => mockGet(...args) },
}));

import { renderHook, act, waitFor } from '@testing-library/react';
import useCoordinatorManagement from '@client-src/hooks/useCoordinatorManagement.js';

describe('Módulo: Coordinadores — useCoordinatorManagement (client)', () => {
    beforeEach(() => {
        mockGet.mockReset();
    });

    test('estado inicial: módulo "ganar" seleccionado por defecto', async () => {
        mockGet.mockResolvedValue({ data: [] });

        const { result } = renderHook(() => useCoordinatorManagement());
        await waitFor(() => expect(result.current.loading).toBe(false));

        expect(result.current.selectedModule).toBe('ganar');
    });

    test('carga coordinadores al montar', async () => {
        const coords = [{ id: 1, userId: 10, moduleName: 'ganar' }];
        mockGet.mockImplementation((url) => {
            if (url === '/coordinators') return Promise.resolve({ data: coords });
            if (url.includes('subcoordinators')) return Promise.resolve({ data: [] });
            if (url.includes('treasurers')) return Promise.resolve({ data: [] });
            return Promise.resolve({ data: { coordinator: null, subCoordinator: null, treasurer: null } });
        });

        const { result } = renderHook(() => useCoordinatorManagement());
        await waitFor(() => expect(result.current.coordinators).toHaveLength(1));

        expect(result.current.coordinators[0]).toMatchObject({ id: 1, moduleName: 'ganar' });
    });

    test('cambiar de módulo dispara fetchModuleData', async () => {
        mockGet.mockResolvedValue({
            data: { coordinator: { id: 1 }, subCoordinator: null, treasurer: null },
        });

        const { result } = renderHook(() => useCoordinatorManagement());
        await waitFor(() => expect(result.current.loading).toBe(false));

        await act(async () => {
            result.current.setSelectedModule('consolidar');
        });

        await waitFor(() => {
            const calls = mockGet.mock.calls.map((c) => c[0]);
            expect(calls.some((u) => u.includes('consolidar'))).toBe(true);
        });
    });

    test('fetchModuleData con respuesta vacía maneja bien', async () => {
        mockGet.mockResolvedValue({
            data: { coordinator: null, subCoordinator: null, treasurer: null },
        });

        const { result } = renderHook(() => useCoordinatorManagement());
        await waitFor(() => expect(result.current.loading).toBe(false));

        await act(async () => {
            result.current.setSelectedModule('enviar');
        });

        await waitFor(() => {
            expect(result.current.moduleData.coordinator).toBeNull();
        });
    });

    test('errores en fetch se manejan sin romper', async () => {
        mockGet.mockRejectedValue(new Error('Network error'));

        const { result } = renderHook(() => useCoordinatorManagement());
        // No debe lanzar excepción
        await waitFor(() => expect(result.current.loading).toBe(false));

        expect(result.current.coordinators).toEqual([]);
    });
});