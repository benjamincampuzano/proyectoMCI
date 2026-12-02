import { useState, useEffect, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CaretRight,
    CaretDown,
    UserMinus,
    Plus,
    MagnifyingGlass,
    ArrowsClockwise,
    Crown,
    UsersThree,
    User,
    Handshake,
    Sparkle,
    DotsSixVertical,
    UserPlus,
    ArrowCounterClockwise,
    TreeStructure,
    X,
    FolderSimpleMinus,
    FolderSimplePlus,
} from '@phosphor-icons/react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../hooks/useAuth';

// Configuración de roles alineada con el schema y UserFormFields.jsx
const ROLE_CONFIG = {
    PASTOR: {
        label: 'Pastor',
        tone: '#10b981',
        badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
        borderGlow: 'border-emerald-500/60 shadow-[0_0_24px_rgba(16,185,129,0.3)] bg-emerald-500/5',
        icon: Crown,
    },
    LIDER_DOCE: {
        label: 'Líder de 12',
        tone: '#8b5cf6',
        badge: 'bg-purple-500/10 text-purple-300 border-purple-500/20',
        borderGlow: 'border-purple-500/60 shadow-[0_0_24px_rgba(139,92,246,0.3)] bg-purple-500/5',
        icon: UsersThree,
    },
    LIDER_CELULA: {
        label: 'Líder de Célula',
        tone: '#5e6ad2',
        badge: 'bg-[var(--ln-brand-indigo)]/10 text-[#828fff] border-[var(--ln-brand-indigo)]/30',
        borderGlow: 'border-[#7170ff] shadow-[0_0_24px_rgba(113,112,255,0.35)] bg-[var(--ln-brand-indigo)]/5',
        icon: Handshake,
    },
    DISCIPULO: {
        label: 'Discípulo',
        tone: '#f59e0b',
        badge: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
        borderGlow: 'border-amber-500/60 shadow-[0_0_24px_rgba(245,158,11,0.3)] bg-amber-500/5',
        icon: User,
    },
    INVITADO: {
        label: 'Invitado',
        tone: '#ec4899',
        badge: 'bg-pink-500/10 text-pink-300 border-pink-500/20',
        borderGlow: 'border-pink-500/60 shadow-[0_0_24px_rgba(236,72,153,0.3)] bg-pink-500/5',
        icon: Sparkle,
    },
};

const getRoleKey = (roles) => {
    if (!roles || roles.length === 0) return 'DISCIPULO';
    if (roles.includes('PASTOR')) return 'PASTOR';
    if (roles.includes('LIDER_DOCE')) return 'LIDER_DOCE';
    if (roles.includes('LIDER_CELULA')) return 'LIDER_CELULA';
    if (roles.includes('INVITADO') || roles.includes('GUEST')) return 'INVITADO';
    return 'DISCIPULO';
};

/**
 * Normaliza el árbol jerárquico recursivamente (excluyendo ADMIN)
 */
function normalizeTree(node, depth = 0) {
    if (!node) return null;

    const children = (node.disciples || [])
        .filter((child) => {
            const roles = (child.roles || []).map((r) => (typeof r === 'string' ? r : r.role?.name || r.name));
            return !roles.includes('ADMIN');
        })
        .map((child) => normalizeTree(child, depth + 1))
        .filter(Boolean);
    const guestChildren = (node.assignedGuests || []).map((guest) => ({
        id: `guest-${guest.id}`,
        rawId: guest.id,
        fullName: guest.name || guest.fullName || 'Invitado sin nombre',
        roles: ['INVITADO'],
        isGuest: true,
        children: [],
        level: depth + 1,
        totalDescendants: 0,
    }));

    const allChildren = [...children, ...guestChildren];
    const totalDescendants = allChildren.reduce((acc, curr) => acc + 1 + curr.totalDescendants, 0);

    return {
        id: node.id,
        rawId: node.id,
        fullName: node.fullName || node.name || 'Sin Nombre',
        roles: node.roles || ['DISCIPULO'],
        email: node.email,
        phone: node.phone,
        level: depth,
        children: allChildren,
        totalDescendants,
        isGuest: !!node.isGuest,
    };
}

/**
 * Tarjeta de Nodo con soporte nativo de Drop Zone en toda la pantalla
 */
const TreeNodeCard = ({
    node,
    isExpanded,
    onToggleExpand,
    isDropTarget,
    canDrop,
    draggedPerson,
    onDragOverTarget,
    onDragLeaveTarget,
    onDropTarget,
    onItemDragStart,
    onItemDragEnd,
    onDetach,
    onManualAssign,
    unassignedList,
    searchQuery,
}) => {
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [showConfirmDetach, setShowConfirmDetach] = useState(false);

    const roleKey = getRoleKey(node.roles);
    const theme = ROLE_CONFIG[roleKey] || ROLE_CONFIG.DISCIPULO;
    const RoleIcon = theme.icon;
    const hasChildren = node.children && node.children.length > 0;
    const isDraggable = node.level > 0;

    const renderName = (name) => {
        if (!searchQuery.trim()) return name;
        const parts = name.split(new RegExp(`(${searchQuery})`, 'gi'));
        return parts.map((part, i) =>
            part.toLowerCase() === searchQuery.toLowerCase() ? (
                <span key={i} className="bg-amber-400/25 text-amber-200 px-0.5 rounded font-bold">
                    {part}
                </span>
            ) : (
                part
            )
        );
    };

    return (
        <div
            className="relative group my-1"
            draggable={isDraggable}
            onDragStart={(e) => {
                if (!isDraggable) return;
                e.stopPropagation();
                const personData = { id: node.rawId, fullName: node.fullName, roles: node.roles, isGuest: Boolean(node.isGuest) };
                e.dataTransfer.setData('application/json', JSON.stringify(personData));
                e.dataTransfer.effectAllowed = 'move';
                onItemDragStart(personData);
            }}
            onDragEnd={(e) => {
                e.stopPropagation();
                onItemDragEnd();
            }}
            onDragOver={(e) => {
                if (!canDrop) return;
                e.preventDefault();
                e.stopPropagation();
                e.dataTransfer.dropEffect = 'move';
                onDragOverTarget(node.rawId);
            }}
            onDragLeave={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!e.currentTarget.contains(e.relatedTarget)) {
                    onDragLeaveTarget(node.rawId);
                }
            }}
            onDrop={(e) => {
                if (!canDrop) return;
                e.preventDefault();
                e.stopPropagation();
                onDropTarget(node.rawId, e);
            }}
        >
            <div
                className={`relative flex items-center justify-between p-3 sm:p-3.5 rounded-2xl border transition-all duration-200 select-none ${
                    isDraggable ? 'cursor-grab active:cursor-grabbing' : ''
                } ${
                    isDropTarget && canDrop
                        ? `bg-[var(--ln-bg-surface-elevated,#191a1b)] ${theme.borderGlow} scale-[1.015]`
                        : 'bg-[var(--ln-bg-panel,#0f1011)] border-white/[0.07] hover:border-white/[0.14] hover:bg-white/[0.02]'
                }`}
            >
                {/* Lado izquierdo: Chevron + Avatar + Datos */}
                <div className="flex items-center space-x-3 min-w-0">
                    {hasChildren ? (
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onToggleExpand();
                            }}
                            className="w-6 h-6 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 text-[var(--ln-text-secondary,#d0d6e0)] transition-colors shrink-0"
                            aria-label={isExpanded ? 'Colapsar rama' : 'Expandir rama'}
                        >
                            {isExpanded ? <CaretDown size={14} weight="bold" /> : <CaretRight size={14} weight="bold" />}
                        </button>
                    ) : (
                        <div className="w-6 h-6 flex items-center justify-center shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
                        </div>
                    )}

                    {/* Avatar con tono temático */}
                    <div
                        className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center border font-bold text-xs uppercase shrink-0"
                        style={{
                            backgroundColor: `${theme.tone}15`,
                            borderColor: `${theme.tone}30`,
                            color: theme.tone,
                        }}
                    >
                        {node.fullName.substring(0, 2)}
                    </div>

                    {/* Nombre y Rol */}
                    <div className="min-w-0">
                        <div className="flex items-center space-x-2">
                            <span className="text-xs sm:text-sm weight-590 text-[var(--ln-text-primary,#f7f8f8)] truncate">
                                {renderName(node.fullName)}
                            </span>
                            <span className={`inline-flex items-center gap-1 text-[10px] weight-510 px-2 py-0.5 rounded-full border ${theme.badge}`}>
                                <RoleIcon size={11} weight="bold" />
                                {theme.label}
                            </span>
                        </div>

                        <div className="flex items-center space-x-3 text-[11px] text-[var(--ln-text-tertiary,#8a8f98)] mt-0.5">
                            {node.totalDescendants > 0 && (
                                <span>
                                    {node.totalDescendants} discípulo{node.totalDescendants > 1 ? 's' : ''} en red
                                </span>
                            )}
                            {node.phone && <span className="hidden sm:inline opacity-75">{node.phone}</span>}
                        </div>
                    </div>
                </div>

                {/* Drop Highlight Overlay visible al pasar sobre el líder */}
                <AnimatePresence>
                    {isDropTarget && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.98 }}
                            className="absolute inset-0 rounded-2xl bg-[#5e6ad2]/25 border-2 border-[#7170ff] backdrop-blur-sm flex items-center justify-center pointer-events-none z-10 shadow-lg"
                        >
                            <div className="flex items-center space-x-2 text-xs weight-590 text-white drop-shadow">
                                <Plus size={16} weight="bold" />
                                <span>
                                    Soltar para asignar {draggedPerson?.fullName ? `a ${draggedPerson.fullName}` : ''} a la red de {node.fullName}
                                </span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Acciones del nodo */}
                <div className="flex items-center space-x-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    {!node.isGuest && (
                        <button
                            type="button"
                            title="Asignar discípulo a este líder"
                            onClick={() => setShowAssignModal(!showAssignModal)}
                            className="p-1.5 rounded-lg text-[var(--ln-text-tertiary,#8a8f98)] hover:text-white hover:bg-white/5 transition-colors"
                        >
                            <Plus size={15} weight="bold" />
                        </button>
                    )}

                    {node.level > 0 && (
                        <button
                            type="button"
                            title="Quitar de esta red"
                            onClick={() => setShowConfirmDetach(true)}
                            className="p-1.5 rounded-lg text-[var(--ln-text-tertiary,#8a8f98)] hover:text-amber-400 hover:bg-amber-500/10 transition-colors"
                        >
                            <UserMinus size={15} weight="bold" />
                        </button>
                    )}
                </div>
            </div>

            {/* Modal de confirmación para desvincular */}
            {showConfirmDetach && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-[#191a1b] border border-white/10 rounded-2xl p-3.5 shadow-2xl z-40 animate-in fade-in zoom-in-95 duration-150">
                    <p className="text-xs text-[var(--ln-text-primary,#f7f8f8)] weight-510 mb-3">
                        ¿Quitar a <strong>{node.fullName}</strong> de esta red? Quedará disponible en personas sin líder.
                    </p>
                    <div className="flex items-center justify-end space-x-2">
                        <button
                            onClick={() => setShowConfirmDetach(false)}
                            className="px-2.5 py-1 text-xs text-[var(--ln-text-tertiary)] hover:text-white transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            onClick={() => {
                                setShowConfirmDetach(false);
                                onDetach(node.rawId);
                            }}
                            className="px-3 py-1 bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 rounded-lg text-xs weight-590 transition-colors"
                        >
                            Quitar
                        </button>
                    </div>
                </div>
            )}

            {/* Popover de asignación por clic accesible */}
            {showAssignModal && (
                <div className="absolute right-0 top-full mt-2 w-72 bg-[#191a1b] border border-white/10 rounded-2xl p-3 shadow-2xl z-40 animate-in fade-in zoom-in-95 duration-150">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/[0.08]">
                        <span className="text-xs weight-590 text-[var(--ln-text-primary)]">Asignar a {node.fullName}</span>
                        <button onClick={() => setShowAssignModal(false)} className="text-[var(--ln-text-tertiary)] hover:text-white">
                            <X size={14} />
                        </button>
                    </div>
                    {(() => {
                        const eligibleList = unassignedList.filter((p) => {
                            const roles = (p.roles || []).map((r) => (typeof r === 'string' ? r : r.role?.name || r.name));
                            return !roles.includes('ADMIN');
                        });
                        if (eligibleList.length === 0) {
                            return (
                                <div className="text-[11px] text-[var(--ln-text-tertiary)] py-3 text-center">
                                    No hay personas sin líder en este momento.
                                </div>
                            );
                        }
                        return (
                            <div className="max-h-48 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                                {eligibleList.map((p) => (
                                    <button
                                        key={p.id}
                                        onClick={() => {
                                            onManualAssign(p, node.rawId);
                                            setShowAssignModal(false);
                                        }}
                                        className="w-full flex items-center justify-between p-2 rounded-xl text-left text-xs text-[var(--ln-text-secondary)] hover:text-white hover:bg-white/5 transition-colors"
                                    >
                                        <span className="truncate">{p.fullName}</span>
                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-[var(--ln-text-tertiary)] shrink-0">
                                            {p.roles?.[0] || 'DISCIPULO'}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        );
                    })()}
                </div>
            )}
        </div>
    );
};

TreeNodeCard.propTypes = {
    node: PropTypes.object.isRequired,
    isExpanded: PropTypes.bool.isRequired,
    onToggleExpand: PropTypes.func.isRequired,
    isDropTarget: PropTypes.bool.isRequired,
    canDrop: PropTypes.bool.isRequired,
    draggedPerson: PropTypes.object,
    onDragOverTarget: PropTypes.func.isRequired,
    onDragLeaveTarget: PropTypes.func.isRequired,
    onDropTarget: PropTypes.func.isRequired,
    onItemDragStart: PropTypes.func.isRequired,
    onItemDragEnd: PropTypes.func.isRequired,
    onDetach: PropTypes.func.isRequired,
    onManualAssign: PropTypes.func.isRequired,
    unassignedList: PropTypes.array.isRequired,
    searchQuery: PropTypes.string,
};

/**
 * Rama recursiva del árbol
 */
const TreeBranch = ({
    node,
    hoveredTargetId,
    draggedPerson,
    isAncestorDragged = false,
    onDragOverTarget,
    onDragLeaveTarget,
    onDropTarget,
    onItemDragStart,
    onItemDragEnd,
    onDetach,
    onManualAssign,
    unassignedList,
    searchQuery,
    expandedMap,
    setExpandedMap,
}) => {
    const isExpanded = expandedMap[node.id] !== false;
    const isSelfDragged = Boolean(draggedPerson && String(draggedPerson.id) === String(node.rawId) && Boolean(draggedPerson.isGuest) === Boolean(node.isGuest));
    const canDrop = !node.isGuest && !isSelfDragged && !isAncestorDragged;
    const isDropTarget = canDrop && String(hoveredTargetId) === String(node.rawId);
    const hasChildren = node.children && node.children.length > 0;

    const toggle = () => {
        setExpandedMap((prev) => ({ ...prev, [node.id]: !isExpanded }));
    };

    return (
        <div className="relative">
            <TreeNodeCard
                node={node}
                isExpanded={isExpanded}
                onToggleExpand={toggle}
                isDropTarget={isDropTarget}
                canDrop={canDrop}
                draggedPerson={draggedPerson}
                onDragOverTarget={onDragOverTarget}
                onDragLeaveTarget={onDragLeaveTarget}
                onDropTarget={onDropTarget}
                onItemDragStart={onItemDragStart}
                onItemDragEnd={onItemDragEnd}
                onDetach={onDetach}
                onManualAssign={onManualAssign}
                unassignedList={unassignedList}
                searchQuery={searchQuery}
            />

            <AnimatePresence initial={false}>
                {isExpanded && hasChildren && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden pl-5 sm:pl-7 ml-4 sm:ml-5 border-l border-white/[0.08] mt-1 space-y-1"
                    >
                        {node.children.map((child) => (
                            <TreeBranch
                                key={child.id}
                                node={child}
                                hoveredTargetId={hoveredTargetId}
                                draggedPerson={draggedPerson}
                                isAncestorDragged={isAncestorDragged || isSelfDragged}
                                onDragOverTarget={onDragOverTarget}
                                onDragLeaveTarget={onDragLeaveTarget}
                                onDropTarget={onDropTarget}
                                onItemDragStart={onItemDragStart}
                                onItemDragEnd={onItemDragEnd}
                                onDetach={onDetach}
                                onManualAssign={onManualAssign}
                                unassignedList={unassignedList}
                                searchQuery={searchQuery}
                                expandedMap={expandedMap}
                                setExpandedMap={setExpandedMap}
                            />
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

TreeBranch.propTypes = {
    node: PropTypes.object.isRequired,
    hoveredTargetId: PropTypes.any,
    draggedPerson: PropTypes.object,
    isAncestorDragged: PropTypes.bool,
    onDragOverTarget: PropTypes.func.isRequired,
    onDragLeaveTarget: PropTypes.func.isRequired,
    onDropTarget: PropTypes.func.isRequired,
    onItemDragStart: PropTypes.func.isRequired,
    onItemDragEnd: PropTypes.func.isRequired,
    onDetach: PropTypes.func.isRequired,
    onManualAssign: PropTypes.func.isRequired,
    unassignedList: PropTypes.array.isRequired,
    searchQuery: PropTypes.string,
    expandedMap: PropTypes.object.isRequired,
    setExpandedMap: PropTypes.func.isRequired,
};

/**
 * Panel lateral de Personas sin Líder con Drag & Drop nativo ilimitado
 */
const UnassignedPanel = ({
    unassigned,
    onItemDragStart,
    onItemDragEnd,
}) => {
    const [search, setSearch] = useState('');

    const filtered = useMemo(() => {
        return unassigned.filter((person) => {
            const roles = (person.roles || []).map((r) => (typeof r === 'string' ? r : r.role?.name || r.name));
            if (roles.includes('ADMIN')) return false;
            const query = search.toLowerCase();
            const matchName = person.fullName?.toLowerCase().includes(query);
            const matchRole = roles.some((r) => r.toLowerCase().includes(query));
            return matchName || matchRole;
        });
    }, [unassigned, search]);

    return (
        <div className="w-full lg:w-80 xl:w-96 lg:fixed lg:right-6 lg:top-24 lg:z-30 flex flex-col bg-[var(--ln-bg-panel,#0f1011)] border border-white/[0.08] rounded-3xl p-4 sm:p-5 shadow-2xl h-[650px] lg:h-[calc(100vh-7.5rem)] shrink-0">
            {/* Header del Panel */}
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                <div className="flex items-center space-x-2.5">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                        <UserPlus size={16} weight="bold" />
                    </div>
                    <div>
                        <h3 className="text-xs sm:text-sm weight-590 text-[var(--ln-text-primary,#f7f8f8)]">
                            Sin Líder Asignado
                        </h3>
                        <p className="text-[10px] text-[var(--ln-text-tertiary,#8a8f98)]">Arrastra libremente sobre cualquier líder</p>
                    </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-xs weight-590 bg-amber-500/10 text-amber-300 border border-amber-500/20">
                    {unassigned.length}
                </span>
            </div>

            {/* Buscador de personas sin líder */}
            <div className="relative my-3">
                <MagnifyingGlass size={14} className="absolute left-3 top-2.5 text-[var(--ln-text-tertiary,#8a8f98)]" />
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar sin líder..."
                    className="w-full bg-white/[0.03] text-xs text-[var(--ln-text-primary,#f7f8f8)] pl-8 pr-3 py-2 rounded-xl border border-white/[0.08] focus:border-[#7170ff] focus:outline-none placeholder:text-[var(--ln-text-tertiary)]"
                />
            </div>

            {/* Lista Arrastrable nativa (HTML5 Drag & Drop: vuela por toda la pantalla sin restricciones de scroll) */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                {filtered.map((person) => {
                    const roleKey = getRoleKey(person.roles);
                    const theme = ROLE_CONFIG[roleKey] || ROLE_CONFIG.DISCIPULO;

                    return (
                        <div
                            key={person.id}
                            draggable
                            onDragStart={(e) => {
                                e.dataTransfer.setData('application/json', JSON.stringify(person));
                                e.dataTransfer.effectAllowed = 'move';
                                onItemDragStart(person);
                            }}
                            onDragEnd={() => {
                                onItemDragEnd();
                            }}
                            className="p-2.5 sm:p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-[#7170ff]/50 hover:bg-white/[0.04] cursor-grab active:cursor-grabbing flex items-center justify-between select-none transition-all hover:scale-[1.01]"
                        >
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <DotsSixVertical size={16} className="text-[var(--ln-text-tertiary)] shrink-0" weight="bold" />
                                <div className="min-w-0">
                                    <div className="text-xs weight-590 text-[var(--ln-text-primary,#f7f8f8)] truncate">
                                        {person.fullName}
                                    </div>
                                    {person.phone && (
                                        <div className="text-[10px] text-[var(--ln-text-tertiary)] truncate">{person.phone}</div>
                                    )}
                                </div>
                            </div>

                            <span className={`text-[9px] weight-510 px-2 py-0.5 rounded-full border ${theme.badge} shrink-0`}>
                                {theme.label}
                            </span>
                        </div>
                    );
                })}

                {filtered.length === 0 && (
                    <div className="h-40 flex flex-col items-center justify-center text-center text-xs text-[var(--ln-text-tertiary)]">
                        {unassigned.length === 0 ? 'No hay personas sin líder.' : 'No se encontraron resultados.'}
                    </div>
                )}
            </div>
        </div>
    );
};

UnassignedPanel.propTypes = {
    unassigned: PropTypes.array.isRequired,
    onItemDragStart: PropTypes.func.isRequired,
    onItemDragEnd: PropTypes.func.isRequired,
};

/**
 * Componente Principal: NetworkHierarchyTree
 * Integra datos de liderazgo de UserFormFields: pastores, lideresDoce, lideresCelula
 */
export default function NetworkHierarchyTree() {
    const { user, isAdmin, hasAnyRole } = useAuth();

    // Tiers de liderazgo tal como en UserFormFields.jsx (excluyendo ADMIN)
    const [leadershipTiers, setLeadershipTiers] = useState({
        pastores: [],
        lideresDoce: [],
        lideresCelula: [],
    });

    const isUserAdmin = isAdmin();
    const defaultTier = (!isUserAdmin && hasAnyRole(['LIDER_CELULA']) && !hasAnyRole(['PASTOR', 'LIDER_DOCE']))
        ? 'LIDER_CELULA'
        : (!isUserAdmin && hasAnyRole(['LIDER_DOCE']) && !hasAnyRole(['PASTOR']))
            ? 'LIDER_DOCE'
            : 'PASTOR';

    const [selectedRoleTier, setSelectedRoleTier] = useState(defaultTier);
    const [selectedLeaderId, setSelectedLeaderId] = useState(isUserAdmin ? null : (user?.id || null));

    const [rawNetwork, setRawNetwork] = useState(null);
    const [unassigned, setUnassigned] = useState([]);
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);
    const [globalSearch, setGlobalSearch] = useState('');
    const [expandedMap, setExpandedMap] = useState({});

    const [draggedPerson, setDraggedPerson] = useState(null);
    const [hoveredTargetId, setHoveredTargetId] = useState(null);
    const [undoToast, setUndoToast] = useState(null);

    // 1. Cargar datos de liderazgo usando los roles definidos en UserFormFields
    const fetchLeadershipTiers = useCallback(async () => {
        try {
            const res = await api.get('/users?leadersOnly=true');
            const leadersData = res.data.users || res.data || [];

            // Excluir administradores de todos los niveles de liderazgo en la red
            const nonAdminLeaders = leadersData.filter((u) => {
                const roles = (u.roles || []).map((r) => (typeof r === 'string' ? r : r.role?.name || r.name));
                return !roles.includes('ADMIN');
            });

            const pastores = nonAdminLeaders.filter((u) => {
                const roles = (u.roles || []).map((r) => (typeof r === 'string' ? r : r.role?.name || r.name));
                return roles.includes('PASTOR');
            });
            const lideresDoce = nonAdminLeaders.filter((u) => {
                const roles = (u.roles || []).map((r) => (typeof r === 'string' ? r : r.role?.name || r.name));
                return roles.includes('LIDER_DOCE');
            });
            const lideresCelula = nonAdminLeaders.filter((u) => {
                const roles = (u.roles || []).map((r) => (typeof r === 'string' ? r : r.role?.name || r.name));
                return roles.includes('LIDER_CELULA');
            });

            const tiers = { pastores, lideresDoce, lideresCelula };
            setLeadershipTiers(tiers);
            return tiers;
        } catch (err) {
            console.error('Error fetching leadership tiers:', err);
            return { pastores: [], lideresDoce: [], lideresCelula: [] };
        }
    }, []);

    // 2. Cargar la red específica del líder seleccionado
    const loadNetwork = useCallback(async (leaderId) => {
        if (!leaderId) return;
        try {
            setSyncing(true);
            const res = await api.get(`/network/${leaderId}`);
            setRawNetwork(res.data);
        } catch (err) {
            toast.error(err.response?.data?.error || 'Error al cargar la red de discipulado');
        } finally {
            setSyncing(false);
            setLoading(false);
        }
    }, []);

    // 3. Cargar personas sin líder (excluyendo ADMIN)
    const loadUnassigned = useCallback(async () => {
        try {
            const res = await api.get('/users?unassignedOnly=true&limit=100');
            const list = (res.data?.users || res.data || [])
                .filter((u) => {
                    const roles = (u.roles || []).map((r) => (typeof r === 'string' ? r : r.role?.name || r.name));
                    return !roles.includes('ADMIN');
                })
                .map((u) => ({
                    id: u.id,
                    fullName: u.fullName || u.profile?.fullName || 'Sin Nombre',
                    roles: (u.roles || []).map((r) => (typeof r === 'string' ? r : r.role?.name || r.name)) || ['DISCIPULO'],
                    phone: u.phone,
                    email: u.email,
                }));
            setUnassigned(list);
        } catch (err) {
            console.error('Error fetching unassigned users:', err);
        }
    }, []);

    const fetchAll = useCallback(async () => {
        setLoading(true);
        const [tiers] = await Promise.all([fetchLeadershipTiers(), loadUnassigned()]);

        const adminLoggedIn = isAdmin();
        let leaderToLoad = adminLoggedIn ? null : selectedLeaderId;

        const currentTier = selectedRoleTier;
        const currentList = currentTier === 'PASTOR'
            ? tiers.pastores
            : currentTier === 'LIDER_DOCE'
                ? tiers.lideresDoce
                : tiers.lideresCelula;

        const isStillValid = leaderToLoad && currentList.some((l) => l.id === leaderToLoad);

        if (!isStillValid) {
            if (currentList.length > 0) {
                leaderToLoad = currentList[0].id;
            } else if (tiers.pastores.length > 0) {
                leaderToLoad = tiers.pastores[0].id;
                setSelectedRoleTier('PASTOR');
            } else if (tiers.lideresDoce.length > 0) {
                leaderToLoad = tiers.lideresDoce[0].id;
                setSelectedRoleTier('LIDER_DOCE');
            } else if (tiers.lideresCelula.length > 0) {
                leaderToLoad = tiers.lideresCelula[0].id;
                setSelectedRoleTier('LIDER_CELULA');
            } else {
                leaderToLoad = null;
            }
        }

        setSelectedLeaderId(leaderToLoad);
        if (leaderToLoad) {
            await loadNetwork(leaderToLoad);
        } else {
            setRawNetwork(null);
            setLoading(false);
        }
    }, [fetchLeadershipTiers, loadUnassigned, loadNetwork, selectedLeaderId, selectedRoleTier, isAdmin]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchAll();
    }, [fetchAll]);

    // Árbol normalizado (excluyendo ADMIN)
    const normalizedTree = useMemo(() => {
        if (!rawNetwork) return null;
        const roles = (rawNetwork.roles || []).map((r) => (typeof r === 'string' ? r : r.role?.name || r.name));
        if (roles.includes('ADMIN')) return null;
        return normalizeTree(rawNetwork);
    }, [rawNetwork]);

    // Manejador de asignación optimista
    const handleAssignToLeader = async (person, targetLeaderId) => {
        const targetNum = parseInt(targetLeaderId, 10);
        if (isNaN(targetNum)) return;

        // Snapshot para Rollback
        const prevUnassigned = [...unassigned];
        const prevNetwork = rawNetwork;

        // Optimismo en UI
        setUnassigned((prev) => prev.filter((p) => p.id !== person.id));
        toast.loading(`Asignando a ${person.fullName}...`, { id: 'assign-action' });

        try {
            if (person.isGuest) {
                await api.put(`/guests/${person.id}`, {
                    assignedToId: targetNum,
                });
            } else {
                await api.post('/network/assign', {
                    userId: person.id,
                    leaderId: targetNum,
                });
            }

            toast.success(`${person.fullName} se integró a la red`, { id: 'assign-action' });
            await loadNetwork(selectedLeaderId);
            await loadUnassigned();

            // Broadcast channel
            const channel = new BroadcastChannel('network_updates');
            channel.postMessage('network_changed');
            channel.close();
        } catch (err) {
            setUnassigned(prevUnassigned);
            setRawNetwork(prevNetwork);
            toast.error(err.response?.data?.error || 'Fallo al asignar. Cambios revertidos.', { id: 'assign-action' });
        }
    };

    // Manejador de desvinculación
    const handleDetachFromLeader = async (personId) => {
        const numId = parseInt(personId, 10);
        if (isNaN(numId)) return;

        const prevNetwork = rawNetwork;
        const prevUnassigned = [...unassigned];

        toast.loading('Desvinculando miembro...', { id: 'detach-action' });

        try {
            await api.delete(`/network/remove/${numId}`);
            toast.success('Miembro desvinculado de la red', { id: 'detach-action' });

            await loadNetwork(selectedLeaderId);
            await loadUnassigned();

            setUndoToast({
                message: 'Se desvinculó de la red.',
                onUndo: async () => {
                    await handleAssignToLeader({ id: numId, fullName: 'Miembro' }, selectedLeaderId);
                    setUndoToast(null);
                },
            });
            setTimeout(() => setUndoToast(null), 6000);

            const channel = new BroadcastChannel('network_updates');
            channel.postMessage('network_changed');
            channel.close();
        } catch (err) {
            setRawNetwork(prevNetwork);
            setUnassigned(prevUnassigned);
            toast.error(err.response?.data?.error || 'Error al desvincular miembro', { id: 'detach-action' });
        }
    };

    // Drag-and-drop nativo: Soltar elemento sobre el nodo
    const handleDropTarget = (targetLeaderId, event) => {
        setHoveredTargetId(null);
        let person = draggedPerson;
        if (!person && event?.dataTransfer) {
            try {
                const data = event.dataTransfer.getData('application/json');
                if (data) person = JSON.parse(data);
            } catch (err) {
                console.error('Error parsing dropped person:', err);
            }
        }

        if (person && String(person.id) !== String(targetLeaderId)) {
            handleAssignToLeader(person, targetLeaderId);
        }
        setDraggedPerson(null);
    };

    const handleExpandAll = () => setExpandedMap({});

    const handleCollapseAll = () => {
        if (!normalizedTree) return;
        const map = {};
        const collapseRecursively = (n) => {
            if (n.level > 0) map[n.id] = false;
            n.children.forEach(collapseRecursively);
        };
        collapseRecursively(normalizedTree);
        setExpandedMap(map);
    };

    // Líderes disponibles según el nivel seleccionado
    const currentTierLeaders = useMemo(() => {
        if (selectedRoleTier === 'PASTOR') return leadershipTiers.pastores;
        if (selectedRoleTier === 'LIDER_DOCE') return leadershipTiers.lideresDoce;
        if (selectedRoleTier === 'LIDER_CELULA') return leadershipTiers.lideresCelula;
        return [];
    }, [selectedRoleTier, leadershipTiers]);

    // Cambiar de nivel jerárquico y seleccionar el primer líder disponible del tier
    const handleTierChange = (tier) => {
        setSelectedRoleTier(tier);
        const leaders = tier === 'PASTOR'
            ? leadershipTiers.pastores
            : tier === 'LIDER_DOCE'
                ? leadershipTiers.lideresDoce
                : leadershipTiers.lideresCelula;

        if (leaders && leaders.length > 0) {
            const isCurrentInTier = leaders.some((l) => l.id === selectedLeaderId);
            const nextLeader = isCurrentInTier
                ? leaders.find((l) => l.id === selectedLeaderId)
                : leaders[0];
            setSelectedLeaderId(nextLeader.id);
            loadNetwork(nextLeader.id);
        } else {
            setSelectedLeaderId(null);
            setRawNetwork(null);
        }
    };

    return (
        <div className="space-y-6">
            {/* Barra de Control y Filtros de Liderazgo */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 rounded-3xl bg-[var(--ln-bg-panel,#0f1011)] border border-white/[0.08]">
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-2xl bg-[var(--ln-brand-indigo,#5e6ad2)]/10 border border-[var(--ln-brand-indigo,#5e6ad2)]/20 flex items-center justify-center text-[var(--ln-brand-indigo,#7170ff)] shrink-0">
                        <TreeStructure size={20} weight="bold" />
                    </div>
                    <div>
                        <h2 className="text-sm sm:text-base weight-590 text-[var(--ln-text-primary,#f7f8f8)]">
                            Red de Discipulado Interactiva
                        </h2>
                        <p className="text-[11px] text-[var(--ln-text-tertiary,#8a8f98)]">
                            Arrastra personas sin líder sobre cualquier líder para integrarlas a su red
                        </p>
                    </div>
                </div>

                {/* Filtros de Jerarquía Ministerial (Pastores, Líderes de 12, Líderes de Célula) */}
                <div className="flex flex-wrap items-center gap-2.5">
                    {/* Selector de Nivel Jerárquico */}
                    {(isAdmin() || hasAnyRole(['PASTOR', 'LIDER_DOCE'])) && (
                        <div className="flex items-center bg-black/5 dark:bg-white/[0.04] p-1 rounded-xl border border-black/10 dark:border-white/[0.08] text-xs gap-1">
                            {[
                                { key: 'PASTOR', label: 'Pastores' },
                                { key: 'LIDER_DOCE', label: 'Líderes 12' },
                                { key: 'LIDER_CELULA', label: 'Líderes Célula' },
                            ].map((tier) => {
                                const isSelected = selectedRoleTier === tier.key;
                                return (
                                    <button
                                        key={tier.key}
                                        type="button"
                                        onClick={() => handleTierChange(tier.key)}
                                        className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
                                            isSelected
                                                ? 'bg-[var(--ln-brand-indigo,#5e6ad2)]/20 text-[var(--ln-brand-indigo,#7170ff)] dark:text-[#828fff] border border-[var(--ln-brand-indigo,#5e6ad2)]/40 shadow-sm font-semibold'
                                                : 'text-[var(--ln-text-secondary,#3c3f44)] dark:text-[var(--ln-text-tertiary,#8a8f98)] hover:text-[var(--ln-text-primary,#1d1d1f)] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 font-medium'
                                        }`}
                                    >
                                        {tier.label}
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    {/* Selector del Líder Específico */}
                    {currentTierLeaders.length > 0 ? (
                        <select
                            value={selectedLeaderId || ''}
                            onChange={(e) => {
                                const newId = parseInt(e.target.value, 10);
                                setSelectedLeaderId(newId);
                                loadNetwork(newId);
                            }}
                            className="bg-black/5 dark:bg-[#191a1b] text-xs text-[var(--ln-text-primary,#1d1d1f)] dark:text-[var(--ln-text-primary,#f7f8f8)] px-3 py-2 rounded-xl border border-black/10 dark:border-white/[0.08] focus:border-[#7170ff] focus:outline-none font-medium cursor-pointer"
                        >
                            {currentTierLeaders.map((leader) => (
                                <option key={leader.id} value={leader.id} className="bg-white dark:bg-[#191a1b] text-gray-900 dark:text-white">
                                    {leader.fullName}
                                </option>
                            ))}
                        </select>
                    ) : (
                        <div className="text-xs text-[var(--ln-text-tertiary)] px-3 py-2 rounded-xl border border-dashed border-black/10 dark:border-white/[0.08]">
                            No hay líderes en esta categoría
                        </div>
                    )}

                    {/* Buscador dentro del árbol */}
                    <div className="relative">
                        <MagnifyingGlass size={14} className="absolute left-3 top-2.5 text-[var(--ln-text-tertiary)]" />
                        <input
                            type="text"
                            value={globalSearch}
                            onChange={(e) => setGlobalSearch(e.target.value)}
                            placeholder="Filtrar red..."
                            className="w-32 sm:w-40 bg-white/[0.03] text-xs text-white pl-8 pr-3 py-2 rounded-xl border border-white/[0.08] focus:border-[#7170ff] focus:outline-none placeholder:text-[var(--ln-text-tertiary)]"
                        />
                    </div>

                    {/* Expandir / Colapsar */}
                    <button
                        onClick={handleExpandAll}
                        title="Expandir todo"
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-[var(--ln-text-secondary)] border border-white/5 transition-colors"
                    >
                        <FolderSimplePlus size={16} />
                    </button>
                    <button
                        onClick={handleCollapseAll}
                        title="Colapsar todo"
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-[var(--ln-text-secondary)] border border-white/5 transition-colors"
                    >
                        <FolderSimpleMinus size={16} />
                    </button>

                    {/* Sincronizar */}
                    <button
                        onClick={() => {
                            loadNetwork(selectedLeaderId);
                            loadUnassigned();
                        }}
                        className="flex items-center space-x-1.5 px-3 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs weight-590 border border-white/5 transition-all"
                    >
                        <ArrowsClockwise size={14} className={syncing ? 'animate-spin' : ''} />
                        <span className="hidden sm:inline">Sincronizar</span>
                    </button>
                </div>
            </div>

            {/* Toast flotante de Deshacer (Undo) */}
            <AnimatePresence>
                {undoToast && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="fixed bottom-6 right-6 z-50 flex items-center space-x-3 bg-[#191a1b] border border-[#7170ff]/40 px-4 py-3 rounded-2xl shadow-2xl backdrop-blur-md"
                    >
                        <span className="text-xs text-slate-200">{undoToast.message}</span>
                        <button
                            onClick={undoToast.onUndo}
                            className="flex items-center space-x-1 px-2.5 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-semibold text-white transition-colors"
                        >
                            <ArrowCounterClockwise size={12} weight="bold" />
                            <span>Deshacer</span>
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Layout Principal: Árbol Jerárquico + Panel Lateral de Sin Líder */}
            <div className="flex flex-col lg:flex-row gap-6 items-start">
                {/* Contenedor del Árbol */}
                <div className={`flex-1 w-full bg-[var(--ln-bg-panel,#0f1011)] border border-white/[0.08] rounded-3xl p-4 sm:p-6 min-h-[650px] overflow-x-auto ${hasAnyRole(['ADMIN', 'PASTOR', 'LIDER_DOCE', 'LIDER_CELULA']) ? 'lg:mr-[21.5rem] xl:mr-[25.5rem]' : ''}`}>
                    {loading ? (
                        <div className="flex flex-col items-center justify-center min-h-[350px]">
                            <ArrowsClockwise size={26} className="text-[#7170ff] animate-spin mb-3" />
                            <span className="text-xs text-[var(--ln-text-tertiary)] animate-pulse">
                                Cargando red de discipulado...
                            </span>
                        </div>
                    ) : normalizedTree ? (
                        <TreeBranch
                            node={normalizedTree}
                            hoveredTargetId={hoveredTargetId}
                            draggedPerson={draggedPerson}
                            onDragOverTarget={(targetId) => setHoveredTargetId(targetId)}
                            onDragLeaveTarget={() => setHoveredTargetId(null)}
                            onDropTarget={handleDropTarget}
                            onItemDragStart={(person) => setDraggedPerson(person)}
                            onItemDragEnd={() => {
                                setDraggedPerson(null);
                                setHoveredTargetId(null);
                            }}
                            onDetach={handleDetachFromLeader}
                            onManualAssign={handleAssignToLeader}
                            unassignedList={unassigned}
                            searchQuery={globalSearch}
                            expandedMap={expandedMap}
                            setExpandedMap={setExpandedMap}
                        />
                    ) : (
                        <div className="flex flex-col items-center justify-center min-h-[350px] text-center">
                            <p className="text-sm text-[var(--ln-text-tertiary)]">
                                No se encontraron registros de red para el líder seleccionado.
                            </p>
                        </div>
                    )}
                </div>

                {/* Panel Lateral de Personas sin Líder con Drag & Drop sin límites de recuadro */}
                {hasAnyRole(['ADMIN', 'PASTOR', 'LIDER_DOCE', 'LIDER_CELULA']) && (
                    <UnassignedPanel
                        unassigned={unassigned}
                        onItemDragStart={(person) => setDraggedPerson(person)}
                        onItemDragEnd={() => {
                            setDraggedPerson(null);
                            setHoveredTargetId(null);
                        }}
                    />
                )}
            </div>
        </div>
    );
}
