import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import Dashboard from '../components/dashboard/Dashboard';
import NetworkHierarchyTree from '../components/NetworkHierarchyTree';
import { SquaresFour, UsersThree } from '@phosphor-icons/react';

const Home = () => {
    const { hasAnyRole } = useAuth();
    const [activeTab, setActiveTab] = useState('dashboard');

    const canViewNetwork = hasAnyRole(['ADMIN', 'PASTOR', 'LIDER_DOCE', 'LIDER_CELULA', 'DISCIPULO']);

    return (
        <div className="space-y-6 sm:space-y-8 pb-10 sm:pb-32">
            {/* Navegación de pestañas: Dashboard vs Red de Discipulado */}
            <div className="sticky top-[84px] z-30 -mx-2 sm:-mx-4 px-2 sm:px-4 py-1 sm:py-2 backdrop-blur-xl bg-[var(--ln-bg-marketing,#08090a)]/80 border-b border-[var(--ln-border-standard,rgba(255,255,255,0.08))]">
                <nav className="flex space-x-1" aria-label="Tabs">
                    <button
                        onClick={() => setActiveTab('dashboard')}
                        className={`py-1.5 sm:py-2 px-3 sm:px-5 rounded-xl weight-510 text-xs sm:text-sm transition-all flex items-center gap-2 ${
                            activeTab === 'dashboard'
                                ? 'bg-[var(--ln-brand-indigo)]/10 text-[var(--ln-brand-indigo,#7170ff)] border border-[var(--ln-brand-indigo)]/20 shadow-sm'
                                : 'text-[var(--ln-text-tertiary,#8a8f98)] hover:text-[var(--ln-text-primary,#f7f8f8)] hover:bg-white/5'
                        }`}
                    >
                        <SquaresFour size={16} weight={activeTab === 'dashboard' ? 'bold' : 'regular'} />
                        <span>Dashboard</span>
                    </button>

                    {canViewNetwork && (
                        <button
                            onClick={() => setActiveTab('red')}
                            className={`py-1.5 sm:py-2 px-3 sm:px-5 rounded-xl weight-510 text-xs sm:text-sm transition-all flex items-center gap-2 ${
                                activeTab === 'red'
                                    ? 'bg-[var(--ln-brand-indigo)]/10 text-[var(--ln-brand-indigo,#7170ff)] border border-[var(--ln-brand-indigo)]/20 shadow-sm'
                                    : 'text-[var(--ln-text-tertiary,#8a8f98)] hover:text-[var(--ln-text-primary,#f7f8f8)] hover:bg-white/5'
                            }`}
                        >
                            <UsersThree size={16} weight={activeTab === 'red' ? 'bold' : 'regular'} />
                            <span>Red de Discipulado</span>
                        </button>
                    )}
                </nav>
            </div>

            {/* Contenido de la pestaña activa */}
            <div className="animate-in fade-in duration-300">
                {activeTab === 'dashboard' ? (
                    <Dashboard />
                ) : (
                    <NetworkHierarchyTree />
                )}
            </div>
        </div>
    );
};

export default Home;
