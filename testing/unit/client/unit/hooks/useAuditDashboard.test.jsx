/**
 * Tests del módulo: Auditoría — useAuditDashboard hook
 * Cubre: client/src/hooks/useAuditDashboard.js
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
import useAuditDashboard from '@client-src/hooks/useAuditDashboard.js';

describe('Módulo: Auditoría — useAuditDashboard hook (client)', () => {
    beforeEach(() => {
        mockGet.mockReset();
    });

    test('estado inicial con filtros vacíos', async () => {
        mockGet.mockResolvedValue({ data: {} });

        const { result } = renderHook(() => useAuditDashboard());
        await waitFor(() => expect(result.current.loading).toBe(false));

        expect(result.current.filters.page).toBe(1);
        expect(result.current.filters.action).toBe('');
        expect(result.current.filters.entityType).toBe('');
    });

    test('carga logs al montar', async () => {
        const logs = [
            { id: 1, action: 'CREATE_USER', entityType: 'User' },
            { id: 2, action: 'UPDATE_GUEST', entityType: 'Guest' },
        ];
        mockGet.mockImplementation((url) => {
            if (url.includes('/logs')) {
                return Promise.resolve({ data: { logs, pagination: { currentPage: 1, pages: 1 } } });
            }
            return Promise.resolve({ data: {} });
        });

        const { result } = renderHook(() => useAuditDashboard());
        await waitFor(() => expect(result.current.logs).toHaveLength(2));

        expect(result.current.logs[0].action).toBe('CREATE_USER');
        expect(result.current.pagination.pages).toBe(1);
    });

    test('carga estadísticas de los últimos 30 días', async () => {
        mockGet.mockImplementation((url) => {
            if (url.includes('stats')) {
                return Promise.resolve({ data: { totalActions: 100, byAction: {} } });
            }
            return Promise.resolve({ data: {} });
        });

        const { result } = renderHook(() => useAuditDashboard());
        await waitFor(() => expect(result.current.stats).toBeTruthy());

        const statsCall = mockGet.mock.calls.find((c) => c[0].includes('stats'));
        expect(statsCall[0]).toMatch(/stats\?days=30/);
    });

    test('setFilters actualiza y re-dispara fetch', async () => {
        mockGet.mockResolvedValue({ data: {} });

        const { result } = renderHook(() => useAuditDashboard());
        await waitFor(() => expect(result.current.loading).toBe(false));

        act(() => {
            result.current.setFilters({
                page: 1,
                action: 'CREATE_USER',
                entityType: '',
                startDate: '',
                endDate: '',
            });
        });

        await waitFor(() => {
            const calls = mockGet.mock.calls.filter((c) => c[0].includes('/logs'));
            const last = calls[calls.length - 1];
            const query = last?.[0] || '';
            expect(query).toMatch(/action=CREATE_USER/);
        });
    });

    test('errores en fetch no rompen el hook', async () => {
        mockGet.mockRejectedValue(new Error('Network error'));

        const { result } = renderHook(() => useAuditDashboard());
        await waitFor(() => expect(result.current.loading).toBe(false));

        // logs se queda como []
        expect(result.current.logs).toEqual([]);
    });
});