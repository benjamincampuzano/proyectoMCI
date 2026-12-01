import { Outlet, Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { House, Users, CrossIcon, UserPlus, Heart, PaperPlaneTilt, Calendar, BookOpen, SignOut, TreeStructure, Target, ShieldCheck, Baby, CaretLeft, CaretRight, GuitarIcon, List, X } from '@phosphor-icons/react';
import UserMenu from '../components/UserMenu';
import PendingTasksPanel from '../components/PendingTasksPanel';
import UserProfileModal from '../components/UserProfileModal';
import ChangePasswordModal from '../components/ChangePasswordModal';
import logo from '../assets/logo.jpg';
import api from '../utils/api';

const SidebarItem = ({ to, icon: Icon, label, active, isCollapsed }) => (
    <Link
        to={to}
        className={`flex items-center ${isCollapsed ? 'justify-center px-0 py-3' : 'space-x-3 px-3 py-2.5'} rounded-lg transition-all duration-200 group ${active
            ? 'bg-[var(--ln-brand-indigo)] text-white shadow-sm'
            : 'text-[var(--ln-text-secondary)] hover:bg-white/[0.04] hover:text-[var(--ln-text-primary)]'
            }`}
        title={isCollapsed ? label : ''}
    >
        <Icon size={22} weight={active ? "fill" : "regular"} className={`${active ? 'text-white' : 'text-[var(--ln-text-tertiary)] group-hover:text-[var(--ln-text-primary)]'} transition-colors`} />
        {!isCollapsed && <span className="text-[14px] weight-510">{label}</span>}
    </Link>
);

const Layout = () => {
    const { user, logout, hasAnyRole, isAdmin } = useAuth();
    const location = useLocation();
    const [isCollapsed, setIsCollapsed] = useState(true);
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [hasKidsAccess, setHasKidsAccess] = useState(false);

    const [prevPath, setPrevPath] = useState(location.pathname);
    if (prevPath !== location.pathname) {
        setPrevPath(location.pathname);
        setIsMobileOpen(false);
    }

    // Check if user has access to KIDS module
    useEffect(() => {
        const checkKidsAccess = async () => {
            try {
                // ADMIN, PASTOR y LIDER_DOCE tienen acceso directo (igual que KidsModuleRoute)
                if (isAdmin() || hasAnyRole(['PASTOR', 'LIDER_DOCE'])) {
                    setHasKidsAccess(true);
                    return;
                }
                const res = await api.get('/kids/students/check-access');
                setHasKidsAccess(res.data.hasAccess);
            } catch (error) {
                console.error('Error checking KIDS access:', error);
                setHasKidsAccess(false);
            }
        };

        if (user) {
            checkKidsAccess();
        }
    }, [user, isAdmin, hasAnyRole]);

    if (!user) return <Outlet />;

    const effectiveCollapsed = isMobileOpen ? false : isCollapsed;

    const navItems = [
        { to: '/', icon: House, label: 'Home' },
        ...(hasAnyRole(['ADMIN', 'PASTOR', 'LIDER_DOCE']) ? [{ to: '/metas', icon: Target, label: 'Metas' }] : []),
        { to: '/ganar', icon: UserPlus, label: 'Ganar' },
        { to: '/consolidar', icon: Heart, label: 'Consolidar' },
        { to: '/discipular', icon: BookOpen, label: 'Discipular' },
        { to: '/enviar', icon: PaperPlaneTilt, label: 'Enviar' },
        ...(hasKidsAccess ? [{ to: '/kids', icon: Baby, label: 'Kids' }] : []),
        { to: '/escuela-de-artes', icon: GuitarIcon, label: 'Artes' },
        { to: '/encuentros', icon: CrossIcon, label: 'Encuentros' },
        { to: '/convenciones', icon: Calendar, label: 'Convenciones' },
        ...(hasAnyRole(['ADMIN', 'PASTOR', 'LIDER_DOCE', 'LIDER_CELULA']) ? [{ to: '/usuarios', icon: Users, label: 'Gestion de Usuarios' }] : []),
        ...(hasAnyRole(['ADMIN', 'PASTOR']) ? [{ to: '/auditoria', icon: TreeStructure, label: 'Auditoria' } ] : [])
    ];

    return (
        <div className="flex min-h-[100dvh] bg-[var(--ln-bg-marketing)] text-[var(--ln-text-primary)] antialiased transition-colors">
            {isMobileOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-[190] md:hidden"
                    onClick={() => setIsMobileOpen(false)}
                />
            )}
            <aside
                className={`${isCollapsed ? 'w-[72px]' : 'w-64'} bg-[var(--ln-bg-panel)] border-r border-[var(--ln-border-standard)] flex flex-col transition-all duration-300 ease-in-out relative z-[100] max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-[200] max-md:w-64 ${isMobileOpen ? 'max-md:translate-x-0' : 'max-md:-translate-x-full'}`}
            >
                <div className={`${effectiveCollapsed ? 'p-4' : 'px-5 py-5'} border-b border-[var(--ln-border-standard)] flex items-center justify-between overflow-hidden bg-white/[0.02]`}>
                    <div className="flex items-center space-x-3.5 min-w-0">
                        <div className={`relative ${effectiveCollapsed ? 'w-10 h-10' : 'w-11 h-11'} transition-all duration-300 flex-shrink-0`}>
                            <div className="relative w-full h-full rounded-xl overflow-hidden border border-[var(--ln-border-standard)] bg-white/5">
                                <img
                                    src={logo}
                                    alt="Somos Logo"
                                    className="w-full h-full object-cover grayscale-[0.2]"
                                />
                            </div>
                        </div>

                        {!effectiveCollapsed && (
                            <div className="min-w-0">
                                <p className="text-[14px] weight-590 text-[var(--ln-text-primary)] truncate leading-tight">
                                    {user.fullName}
                                </p>
                                <p className="text-[10px] uppercase tracking-widest text-[var(--ln-text-tertiary)] font-bold mt-0.5">
                                    Somos Panel
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="absolute -right-3.5 top-[76px] bg-[var(--ln-bg-surface)] border border-[var(--ln-border-standard)] rounded-full p-1.5 shadow-xl hover:shadow-2xl transition-all z-[110] text-[var(--ln-text-tertiary)] hover:text-[var(--ln-accent-violet)] flex items-center justify-center group max-md:hidden"
                    title={isCollapsed ? "Expandir" : "Colapsar"}
                >
                    <div className="group-hover:scale-110 transition-transform">
                        {isCollapsed ? <CaretRight size={14} weight="bold" /> : <CaretLeft size={14} weight="bold" />}
                    </div>
                </button>

                <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
                    {navItems.map((item) => (
                        <SidebarItem
                            key={item.to}
                            to={item.to}
                            icon={item.icon}
                            label={item.label}
                            active={location.pathname === item.to}
                            isCollapsed={effectiveCollapsed}
                        />
                    ))}
                </nav>

                <div className="p-3 border-t border-[var(--ln-border-standard)] bg-black/[0.02]">
                    <button
                        onClick={logout}
                        className={`flex items-center ${effectiveCollapsed ? 'justify-center px-0 py-3' : 'space-x-3 px-3 py-2.5'} w-full rounded-lg text-red-500 hover:bg-red-500/10 transition-all group`}
                        title={effectiveCollapsed ? "Cerrar Sesion" : ""}
                    >
                        <SignOut size={22} weight="regular" className="group-hover:scale-110 transition-transform" />
                        {!effectiveCollapsed && <span className="text-[14px] weight-510">Cerrar Sesion</span>}
                    </button>
                </div>
            </aside>

            <main className="flex-1 overflow-auto bg-[var(--ln-bg-marketing)] flex flex-col relative max-md:min-w-0">
                <header className="bg-white/[0.8] dark:bg-[var(--ln-bg-panel)]/80 backdrop-blur-md border-b border-[var(--ln-border-standard)] px-4 md:px-8 h-[73px] flex items-center justify-between sticky top-0 z-[90]">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setIsMobileOpen(!isMobileOpen)}
                            className="md:hidden p-2 -ml-2 text-[var(--ln-text-secondary)] hover:text-[var(--ln-text-primary)] hover:bg-[var(--ln-btn-subtle)] rounded-lg transition-colors"
                            title="Menú"
                        >
                            <List size={20} weight="bold" />
                        </button>
                        <h2 className="text-[15px] weight-510 text-[var(--ln-text-secondary)] tracking-tight">
                            {navItems.find(item => location.pathname === item.to)?.label || 'Dashboard'}
                        </h2>
                    </div>
                    <div className="flex items-center gap-4">
                        <PendingTasksPanel />
                        <UserMenu
                            onOpenProfile={() => setShowProfileModal(true)}
                        />
                    </div>
                </header>

                <div className="flex-1 p-4 md:p-8 max-w-[1440px] mx-auto w-full">
                    <Outlet />
                </div>
            </main>

            <UserProfileModal
                isOpen={showProfileModal}
                onClose={() => setShowProfileModal(false)}
            />

            <ChangePasswordModal
                isOpen={user?.mustChangePassword}
                onClose={() => { }}
                onLogout={logout}
            />
        </div>
    );
};

export default Layout;
