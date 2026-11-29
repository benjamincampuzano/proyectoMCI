import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { PageHeader } from '../ui';
import { ArrowsClockwise } from '@phosphor-icons/react';
import UnifiedDashboard from './unified/UnifiedDashboard';

/**
 * Dashboard principal del Home: saludo, sincronización y panel unificado por módulos.
 * Se mantiene como componente independiente para poder reutilizarlo fuera de la ruta `/`.
 */
const Dashboard = () => {
    const { user } = useAuth();
    const [dashKey, setDashKey] = useState(0);

    const refreshAll = () => {
        setDashKey((k) => k + 1);
    };

    useEffect(() => {
        const channel = new BroadcastChannel('network_updates');
        channel.onmessage = (event) => {
            if (event.data === 'network_changed') {
                setDashKey((k) => k + 1);
            }
        };
        return () => channel.close();
    }, []);

    return (
        <div className="space-y-6 sm:space-y-10 pb-6 sm:pb-32">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-6 animate-in slide-in-from-top-4 duration-700">
                <PageHeader
                    title={`Hola, ${user?.fullName?.split(' ')[0] || 'Usuario'}`}
                    description="Sé diligente en conocer el estado de tus ovejas, y mira con cuidado por tus rebaños. (Proverbios 27:23)"
                />
                <button
                    onClick={refreshAll}
                    className="flex items-center gap-2 sm:gap-2.5 px-3 sm:px-5 py-1 sm:py-2.5 bg-white/5 border border-white/5 hover:border-white/10 hover:bg-white/10 text-[var(--ln-text-primary)] rounded-lg sm:rounded-xl weight-590 text-[11px] sm:text-[13px] transition-all backdrop-blur-md active:scale-95 group shadow-xl"
                >
                    <ArrowsClockwise className="w-3 sm:w-4 h-3 sm:h-4 text-[var(--ln-brand-indigo)] group-hover:rotate-180 transition-transform duration-500" weight="bold" />
                    <span>Sincronizar Datos</span>
                </button>
            </div>

            <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                <UnifiedDashboard key={dashKey} />
            </div>
        </div>
    );
};

export default Dashboard;
