import React from 'react';
import { Flame, Star, Volume2, VolumeX } from 'lucide-react';
import { Difficulty, VisualShape } from '../types/game';

interface GameToolbarProps {
  title: string;
  difficulty: Difficulty;
  onDifficultyChange: (d: Difficulty) => void;
  shape?: VisualShape;
  onShapeChange?: (s: VisualShape) => void;
  muted: boolean;
  onToggleMute: () => void;
  score: number;
  streak?: number;
  progressText: string;
}

const DIFFICULTIES: { value: Difficulty; label: string }[] = [
  { value: 'MUDAH', label: 'Mudah' },
  { value: 'SEDANG', label: 'Sedang' },
  { value: 'TANTANGAN', label: 'Tantangan' },
];

export const GameToolbar: React.FC<GameToolbarProps> = ({
  title,
  difficulty,
  onDifficultyChange,
  shape,
  onShapeChange,
  muted,
  onToggleMute,
  score,
  streak = 0,
  progressText,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:px-6 mb-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900">
            {title}
          </h1>
          <div className="flex items-center gap-3 text-xs sm:text-sm text-slate-600 mt-0.5 font-mono tabular-nums">
            <span>{progressText}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-sky-700 font-semibold">
              <Star className="w-3.5 h-3.5 text-amber-500" fill="currentColor" />
              Skor: {score}
            </span>
            {streak > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                  <Flame className="w-3.5 h-3.5 text-orange-500" />
                  Beruntun {streak}x
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {/* Difficulty segmented control */}
        <div
          role="group"
          aria-label="Tingkat kesulitan"
          className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200"
        >
          {DIFFICULTIES.map((item) => {
            const active = difficulty === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => onDifficultyChange(item.value)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Shape toggle when applicable */}
        {shape && onShapeChange && (
          <div
            role="group"
            aria-label="Bentuk visual"
            className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200"
          >
            <button
              type="button"
              onClick={() => onShapeChange('CIRCLE')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                shape === 'CIRCLE'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Pizza
            </button>
            <button
              type="button"
              onClick={() => onShapeChange('BAR')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                shape === 'BAR'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Pita
            </button>
          </div>
        )}

        {/* Sound toggle */}
        <button
          type="button"
          onClick={onToggleMute}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-xl hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
          aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
        >
          {muted ? (
            <>
              <VolumeX className="w-4 h-4 text-slate-500" />
              <span>Bisu</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 text-sky-600" />
              <span>Suara</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
