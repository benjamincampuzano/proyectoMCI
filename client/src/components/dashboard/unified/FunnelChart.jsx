import { useId } from 'react';
import PropTypes from 'prop-types';

const CENTER_X = 300;
const MAX_WIDTH = 560;
const STEP = 88;
const LAST_TAPER = 70;
const STAGE_HEIGHT = 72;
const GAP = 4;
const TEXT_PADDING = 26;

const topWidth = (index) => MAX_WIDTH - index * STEP;
const bottomWidth = (index, count) => (index < count - 1 ? topWidth(index + 1) : topWidth(index) - LAST_TAPER);

/**
 * Embudo vertical con segmentos trapezoidales: cada etapa es más estrecha que la anterior.
 * Mantiene las cuatro etapas visibles aunque haya un filtro de estado activo.
 */
const FunnelChart = ({ stages, activeKey = '', onSelect }) => {
    const uid = useId().replace(/:/g, '');
    const total = stages.reduce((sum, stage) => sum + (Number(stage.value) || 0), 0);
    const height = stages.length * STAGE_HEIGHT + Math.max(stages.length - 1, 0) * GAP + 8;

    return (
        <svg
            viewBox={`0 0 600 ${height}`}
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-full max-w-3xl mx-auto"
            role="img"
            aria-label="Embudo de consolidación de invitados"
        >
            {stages.map((stage, index) => {
                const tWidth = topWidth(index);
                const bWidth = bottomWidth(index, stages.length);
                const y = 4 + index * (STAGE_HEIGHT + GAP);
                const centerY = y + STAGE_HEIGHT / 2;
                // Anclar al borde más estrecho evita que el texto se salga del trapecio.
                const leftX = CENTER_X - bWidth / 2 + TEXT_PADDING;
                const rightX = CENTER_X + bWidth / 2 - TEXT_PADDING;
                const value = Number(stage.value) || 0;
                const percent = total > 0 ? Math.round((value / total) * 100) : 0;
                const active = activeKey === stage.key;
                const clipId = `funnel-${uid}-${stage.key}`;

                const points = [
                    `${CENTER_X - tWidth / 2},${y}`,
                    `${CENTER_X + tWidth / 2},${y}`,
                    `${CENTER_X + bWidth / 2},${y + STAGE_HEIGHT}`,
                    `${CENTER_X - bWidth / 2},${y + STAGE_HEIGHT}`,
                ].join(' ');

                return (
                    <g
                        key={stage.key}
                        role="button"
                        tabIndex={0}
                        className="cursor-pointer outline-none transition-opacity hover:opacity-100 focus:opacity-100"
                        opacity={activeKey && !active ? 0.55 : 1}
                        onClick={() => onSelect?.(stage.key)}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                                event.preventDefault();
                                onSelect?.(stage.key);
                            }
                        }}
                        aria-label={`${stage.label}: ${value} invitados (${percent}% del total). Clic para filtrar.`}
                    >
                        <title>{`${stage.label}: ${value} invitados · ${percent}% del total`}</title>
                        <defs>
                            <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
                                <polygon points={points} />
                            </clipPath>
                        </defs>
                        <polygon
                            points={points}
                            fill={stage.color}
                            fillOpacity={active ? 0.98 : 0.78}
                            stroke={active ? '#ffffff' : 'rgba(255,255,255,0.18)'}
                            strokeWidth={active ? 2.5 : 1}
                            strokeLinejoin="round"
                        />
                        <g clipPath={`url(#${clipId})`}>
                            <text x={leftX} y={centerY - 6} textAnchor="start" fontSize="13" fontWeight="600" fill="#ffffff">
                                {stage.label}
                            </text>
                            <text x={leftX} y={centerY + 14} textAnchor="start" fontSize="10" fontWeight="500" fill="#ffffff" opacity="0.75">
                                {`${percent}% del total`}
                            </text>
                            <text x={rightX} y={centerY + 6} textAnchor="end" fontSize="16" fontWeight="700" fill="#ffffff">
                                {value.toLocaleString('es-CO')}
                            </text>
                        </g>
                    </g>
                );
            })}
        </svg>
    );
};

FunnelChart.propTypes = {
    stages: PropTypes.arrayOf(PropTypes.shape({
        key: PropTypes.string.isRequired,
        label: PropTypes.string.isRequired,
        value: PropTypes.number,
        color: PropTypes.string,
    })).isRequired,
    activeKey: PropTypes.string,
    onSelect: PropTypes.func,
};

export default FunnelChart;
