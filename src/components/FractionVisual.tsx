import React from 'react';
import { VisualShape } from '../types/game';

interface FractionVisualProps {
  numerator: number;
  denominator: number;
  shape: VisualShape;
  tone?: 'orange' | 'sky' | 'emerald' | 'amber';
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onSelectSliceCount?: (newNumerator: number) => void;
  showPartLabels?: boolean;
}

const TONE_COLORS = {
  orange: {
    fill: '#F97316',
    fillHover: '#EA580C',
    crust: '#FDBA74',
    stroke: '#FFFFFF',
    empty: '#F1F5F9',
    border: '#CBD5E1',
  },
  sky: {
    fill: '#0284C7',
    fillHover: '#0369A1',
    crust: '#7DD3FC',
    stroke: '#FFFFFF',
    empty: '#F1F5F9',
    border: '#CBD5E1',
  },
  emerald: {
    fill: '#059669',
    fillHover: '#047857',
    crust: '#6EE7B7',
    stroke: '#FFFFFF',
    empty: '#F1F5F9',
    border: '#CBD5E1',
  },
  amber: {
    fill: '#D97706',
    fillHover: '#B45309',
    crust: '#FCD34D',
    stroke: '#FFFFFF',
    empty: '#F1F5F9',
    border: '#CBD5E1',
  },
};

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function createSlicePath(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    'M',
    cx,
    cy,
    'L',
    start.x,
    start.y,
    'A',
    r,
    r,
    0,
    largeArc,
    0,
    end.x,
    end.y,
    'Z',
  ].join(' ');
}

export const FractionVisual: React.FC<FractionVisualProps> = ({
  numerator,
  denominator,
  shape,
  tone = 'orange',
  size = 'md',
  interactive = false,
  onSelectSliceCount,
  showPartLabels = false,
}) => {
  const safeDen = Math.max(1, Math.min(16, denominator));
  const safeNum = Math.max(0, Math.min(safeDen, numerator));
  const colors = TONE_COLORS[tone];

  if (shape === 'CIRCLE') {
    const dim = size === 'sm' ? 84 : size === 'md' ? 148 : 204;
    const cx = dim / 2;
    const cy = dim / 2;
    const radius = dim * 0.43;

    const handleSliceClick = (idx: number) => {
      if (!interactive || !onSelectSliceCount) return;
      const targetCount = idx + 1;
      if (targetCount === safeNum && safeNum > 0) {
        onSelectSliceCount(targetCount - 1);
      } else {
        onSelectSliceCount(targetCount);
      }
    };

    return (
      <svg
        width={dim}
        height={dim}
        viewBox={`0 0 ${dim} ${dim}`}
        role="img"
        aria-label={`Diagram lingkaran menunjukkan ${safeNum} dari ${safeDen} bagian`}
        className="shrink-0 overflow-visible"
      >
        <circle
          cx={cx}
          cy={cy}
          r={radius + 4}
          fill="#FFFFFF"
          stroke={colors.border}
          strokeWidth={1.5}
        />
        {safeDen === 1 ? (
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill={safeNum >= 1 ? colors.fill : colors.empty}
            stroke={colors.border}
            strokeWidth={1.5}
            className={interactive ? 'cursor-pointer transition-opacity hover:opacity-90' : ''}
            onClick={() => handleSliceClick(0)}
          />
        ) : (
          Array.from({ length: safeDen }).map((_, idx) => {
            const startAngle = (idx * 360) / safeDen;
            const endAngle = ((idx + 1) * 360) / safeDen;
            const isShaded = idx < safeNum;
            const path = createSlicePath(cx, cy, radius, startAngle, endAngle);

            const midAngle = (startAngle + endAngle) / 2;
            const labelPos = polarToCartesian(cx, cy, radius * 0.62, midAngle);

            return (
              <g
                key={idx}
                onClick={() => handleSliceClick(idx)}
                className={
                  interactive
                    ? 'cursor-pointer transition-opacity duration-150 hover:opacity-85'
                    : ''
                }
              >
                <path
                  d={path}
                  fill={isShaded ? colors.fill : colors.empty}
                  stroke={isShaded ? '#FFFFFF' : colors.border}
                  strokeWidth={size === 'sm' ? 1.5 : 2}
                  strokeLinejoin="round"
                />
                {showPartLabels && safeDen <= 10 && size !== 'sm' && (
                  <text
                    x={labelPos.x}
                    y={labelPos.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={safeDen > 6 ? 10 : 12}
                    fontWeight="600"
                    fill={isShaded ? '#FFFFFF' : '#64748B'}
                    className="pointer-events-none select-none font-mono"
                  >
                    {idx + 1}
                  </text>
                )}
              </g>
            );
          })
        )}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke={colors.border}
          strokeWidth={1.5}
          className="pointer-events-none"
        />
      </svg>
    );
  }

  // BAR (Pita Pecahan)
  const heightClass =
    size === 'sm' ? 'h-8' : size === 'md' ? 'h-12' : 'h-14 sm:h-16';
  const widthClass =
    size === 'sm'
      ? 'w-28'
      : size === 'md'
        ? 'w-56 sm:w-64'
        : 'w-full max-w-md';

  return (
    <div
      role="img"
      aria-label={`Pita pecahan menunjukkan ${safeNum} dari ${safeDen} bagian`}
      className={`${widthClass} ${heightClass} flex rounded-lg overflow-hidden border border-slate-300 bg-slate-100 shrink-0`}
    >
      {Array.from({ length: safeDen }).map((_, idx) => {
        const isShaded = idx < safeNum;
        return (
          <button
            key={idx}
            type="button"
            disabled={!interactive}
            onClick={() => {
              if (!interactive || !onSelectSliceCount) return;
              const target = idx + 1;
              onSelectSliceCount(target === safeNum && safeNum > 0 ? target - 1 : target);
            }}
            className={`flex-1 h-full flex items-center justify-center transition-colors duration-150 ${
              idx < safeDen - 1 ? 'border-r border-white/80' : ''
            } ${
              interactive
                ? 'cursor-pointer hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-slate-900'
                : 'cursor-default'
            }`}
            style={{
              backgroundColor: isShaded ? colors.fill : colors.empty,
              borderRightColor: isShaded ? '#FFFFFF' : '#CBD5E1',
            }}
            aria-label={interactive ? `Pilih ${idx + 1} dari ${safeDen} bagian` : undefined}
          >
            {showPartLabels && safeDen <= 10 && size !== 'sm' && (
              <span
                className={`text-xs font-mono font-semibold select-none ${
                  isShaded ? 'text-white' : 'text-slate-500'
                }`}
              >
                {idx + 1}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
