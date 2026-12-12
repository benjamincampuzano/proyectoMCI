/**
 * Tests del módulo: Dashboard — Servicio
 * Cubre: server/services/dashboardService.js
 */

import { vi, describe, test, expect, beforeEach } from 'vitest';
import { nativeMock, nativeRequire } from '../../helpers/nativeMock.js';

const mockGuestCount = vi.fn();
const mockSeminarModuleCount = vi.fn();
const mockSeminarEnrollmentCount = vi.fn();
const mockCellCount = vi.fn();
const mockCellGroupBy = vi.fn();
const mockCellAttendanceFindFirst = vi.fn();
const mockCellAttendanceCount = vi.fn();
const mockCellAttendanceGroupBy = vi.fn();

nativeMock(import.meta.url, '../../../../../server/utils/database.js', {
    guest: {
        count: (...args) => mockGuestCount(...args)
    },
    seminarModule: {
        count: (...args) => mockSeminarModuleCount(...args)
    },
    seminarEnrollment: {
        count: (...args) => mockSeminarEnrollmentCount(...args)
    },
    cell: {
        count: (...args) => mockCellCount(...args),
        groupBy: (...args) => mockCellGroupBy(...args)
    },
    cellAttendance: {
        findFirst: (...args) => mockCellAttendanceFindFirst(...args),
        count: (...args) => mockCellAttendanceCount(...args),
        groupBy: (...args) => mockCellAttendanceGroupBy(...args)
    }
});

const {
    getGanarStats,
    getDiscipularStats,
    getEnviarStats
} = nativeRequire(import.meta.url, '../../../../../server/services/dashboardService.js');

describe('Módulo: Dashboard — Servicio (server)', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('getGanarStats', () => {
        test('calcula correctamente los totales y tasa de conversión', async () => {
            mockGuestCount
                .mockResolvedValueOnce(100) // total
                .mockResolvedValueOnce(20)  // NUEVO
                .mockResolvedValueOnce(30)  // CONTACTADO
                .mockResolvedValueOnce(25)  // CONSOLIDADO
                .mockResolvedValueOnce(25); // GANADO

            const stats = await getGanarStats();
            expect(stats.totalGuests).toBe(100);
            expect(stats.newGuests).toBe(20);
            expect(stats.contactedGuests).toBe(30);
            expect(stats.consolidatedGuests).toBe(25);
            expect(stats.ganadosGuests).toBe(25);
            expect(stats.conversionRate).toBe(25.0);
        });

        test('devuelve 0% de conversión si no hay invitados', async () => {
            mockGuestCount
                .mockResolvedValueOnce(0)
                .mockResolvedValueOnce(0)
                .mockResolvedValueOnce(0)
                .mockResolvedValueOnce(0)
                .mockResolvedValueOnce(0);

            const stats = await getGanarStats();
            expect(stats.totalGuests).toBe(0);
            expect(stats.conversionRate).toBe(0);
        });
    });

    describe('getDiscipularStats', () => {
        test('calcula módulos activos y completion rate', async () => {
            mockSeminarModuleCount.mockResolvedValue(5);
            mockSeminarEnrollmentCount
                .mockResolvedValueOnce(30) // inscritos
                .mockResolvedValueOnce(20); // graduados

            const stats = await getDiscipularStats();
            expect(stats.activeModules).toBe(5);
            expect(stats.enrolledStudents).toBe(30);
            expect(stats.graduatedStudents).toBe(20);
            expect(stats.completionRate).toBe(40.0);
        });
    });

    describe('getEnviarStats', () => {
        test('obtiene células y líderes activos', async () => {
            mockCellCount.mockResolvedValue(12);
            mockCellGroupBy.mockResolvedValue([{ leaderId: 1 }, { leaderId: 2 }]);
            mockCellAttendanceFindFirst.mockResolvedValue({ date: new Date('2026-10-01T00:00:00.000Z') });
            mockCellAttendanceCount.mockResolvedValue(85);
            mockCellAttendanceGroupBy.mockResolvedValue([
                { date: new Date('2026-10-01T00:00:00.000Z'), _count: { id: 85 } }
            ]);

            const stats = await getEnviarStats();
            expect(stats.totalCells).toBe(12);
            expect(stats.activeLeaders).toBe(2);
            expect(stats.recentAttendance).toBe(85);
            expect(stats.attendanceHistory).toHaveLength(1);
        });

        test('no pone en cero las células si falla la asistencia', async () => {
            mockCellCount.mockResolvedValue(12);
            mockCellGroupBy.mockResolvedValue([{ leaderId: 1 }]);
            mockCellAttendanceFindFirst.mockRejectedValue(new Error('db down'));
            mockCellAttendanceGroupBy.mockRejectedValue(new Error('db down'));

            const stats = await getEnviarStats();
            expect(stats.totalCells).toBe(12);
            expect(stats.activeLeaders).toBe(1);
            expect(stats.recentAttendance).toBe(0);
        });

        test('totalCells cuenta el stock del sistema: ignora fechas, respeta scope', async () => {
            mockCellCount.mockResolvedValue(44);
            mockCellGroupBy.mockResolvedValue([{ leaderId: 1 }]);
            mockCellAttendanceFindFirst.mockResolvedValue(null);
            mockCellAttendanceGroupBy.mockResolvedValue([]);

            const stats = await getEnviarStats(null, { startDate: '2026-07-07', endDate: '2026-10-07' });
            expect(stats.totalCells).toBe(44);
            const where = mockCellCount.mock.calls[0][0].where;
            expect(where.isDeleted).toBe(false);
            expect(where.createdAt).toBeUndefined();
            expect(where.OR).toBeUndefined();
        });
    });
});
