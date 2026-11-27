import React, { useState } from 'react';
import { Award, Home, RotateCcw, Star } from 'lucide-react';
import { RoundSummaryData } from '../types/game';

interface RoundSummaryProps {
  summary: RoundSummaryData;
  onPlayAgain: () => void;
  onBackHome: () => void;
}

export const RoundSummary: React.FC<RoundSummaryProps> = ({
  summary,
  onPlayAgain,
  onBackHome,
}) => {
  const [imgError, setImgError] = useState(false);

  const accuracy =
    summary.totalQuestions > 0
      ? Math.round((summary.correctCount / summary.totalQuestions) * 100)
      : 100;

  const praiseTitle =
    summary.starsEarned === 3
      ? 'Luar Biasa! Kamu Hebat Sekali'
      : summary.starsEarned === 2
        ? 'Bagus Sekali! Terus Berlatih'
        : 'Awal yang Baik! Yuk Coba Lagi';

  return (
    <div className="max-w-2xl mx-auto my-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm text-center">
      <div className="flex justify-center mb-6">
        {!imgError ? (
          <img
            src="/src/assets/images/trophy_star_badge_1795767002201.jpg"
            alt="Piala Bintang Kemenangan"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-32 h-32 rounded-2xl object-cover border border-slate-200"
          />
        ) : (
          <div className="w-32 h-32 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-amber-500">
            <Award className="w-16 h-16" />
          </div>
        )}
      </div>

      <p className="text-sm font-medium text-slate-500 mb-1">
        {summary.modeTitle}
      </p>
      <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4 text-balance">
        {praiseTitle}
      </h2>

      {/* Stars earned */}
      <div
        className="flex items-center justify-center gap-3 mb-8"
        aria-label={`Mendapat ${summary.starsEarned} dari 3 bintang`}
      >
        {[1, 2, 3].map((starIndex) => {
          const earned = starIndex <= summary.starsEarned;
          return (
            <div
              key={starIndex}
              className={`w-12 h-12 rounded-xl flex items-center justify-center border ${
                earned
                  ? 'bg-amber-50 border-amber-300 text-amber-500'
                  : 'bg-slate-50 border-slate-200 text-slate-300'
              }`}
            >
              <Star
                className="w-7 h-7"
                fill={earned ? 'currentColor' : 'none'}
              />
            </div>
          );
        })}
      </div>

      {/* Metrics row using clean tabular-nums */}
      <div className="grid grid-cols-3 gap-4 py-5 border-y border-slate-200 mb-8">
        <div>
          <p className="text-xs font-medium text-slate-500 mb-1">Total Skor</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-sky-700">
            {summary.score}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500 mb-1">
            {summary.extraMetricLabel || 'Ketepatan'}
          </p>
          <p className="text-2xl font-bold font-mono tabular-nums text-emerald-700">
            {summary.extraMetricValue || `${accuracy}%`}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500 mb-1">
            Beruntun Terbaik
          </p>
          <p className="text-2xl font-bold font-mono tabular-nums text-amber-600">
            {summary.maxStreak}x
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          type="button"
          onClick={onPlayAgain}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-sky-600 rounded-xl hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-sky-600"
        >
          <RotateCcw className="w-4 h-4" />
          Main Lagi
        </button>
        <button
          type="button"
          onClick={onBackHome}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-xl hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-500"
        >
          <Home className="w-4 h-4" />
          Pilih Mode Lain
        </button>
      </div>
    </div>
  );
};
