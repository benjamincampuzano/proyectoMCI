import { describe, test, expect } from 'vitest';
import { render } from '@testing-library/react';
import DashboardSkeleton from '@client-src/components/dashboard/DashboardSkeleton.jsx';

describe('Dashboard — DashboardSkeleton (client)', () => {
    test('renderiza contenedor con animación pulse', () => {
        const { container } = render(<DashboardSkeleton />);
        const pulseContainer = container.querySelector('.animate-pulse');
        expect(pulseContainer).toBeInTheDocument();
    });
});
