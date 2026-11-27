import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import {
  Difficulty,
  RoundSummaryData,
  VisualMatchQuestion,
  VisualShape,
} from '../types/game';
import { generateVisualMatchQuestions } from '../utils/fractions';
import { sound } from '../utils/sound';
import { FractionDisplay } from './FractionDisplay';
import { FractionVisual } from './FractionVisual';
import { GameToolbar } from './GameToolbar';
import { RoundSummary } from './RoundSummary';

interface VisualMatchGameProps {
  muted: boolean;
  onToggleMute: () => void;
  onRecordResult: (score: number, stars: number) => void;
  onBackHome: () => void;
}

const TOTAL_QUESTIONS = 8;

export const VisualMatchGame: React.FC<VisualMatchGameProps> = ({
  muted,
  onToggleMute,
  onRecordResult,
  onBackHome,
}) => {
  const [difficulty, setDifficulty] = useState<Difficulty>('MUDAH');
  const [shape, setShape] = useState<VisualShape>('CIRCLE');
  const [questions, setQuestions] = useState<VisualMatchQuestion[]>(() =>
    generateVisualMatchQuestions('MUDAH', TOTAL_QUESTIONS)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [summary, setSummary] = useState<RoundSummaryData | null>(null);

  const startNewRound = useCallback((diff: Difficulty) => {
    setQuestions(generateVisualMatchQuestions(diff, TOTAL_QUESTIONS));
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setCorrectCount(0);
    setStreak(0);
    setMaxStreak(0);
    setSummary(null);
  }, []);

  const handleDifficultyChange = (newDiff: Difficulty) => {
    sound.playClick();
    setDifficulty(newDiff);
    startNewRound(newDiff);
  };

  const currentQ = questions[currentIndex];
  const isAnswered = selectedOption !== null;
  const isCorrect = isAnswered && selectedOption === currentQ.correctIndex;

  const handleSelectOption = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);

    if (idx === currentQ.correctIndex) {
      sound.playCorrect();
      const nextStreak = streak + 1;
      const bonus = nextStreak >= 3 ? 5 : 0;
      setScore((prev) => prev + 15 + bonus);
      setCorrectCount((prev) => prev + 1);
      setStreak(nextStreak);
      setMaxStreak((prev) => Math.max(prev, nextStreak));
    } else {
      sound.playWrong();
      setStreak(0);
    }
  };

  const handleNext = useCallback(() => {
    sound.playClick();
    if (currentIndex + 1 >= TOTAL_QUESTIONS) {
      const stars =
        correctCount >= 7 ? 3 : correctCount >= 5 ? 2 : 1;
      sound.playVictory();
      onRecordResult(score, stars);
      setSummary({
        modeTitle: 'Tantangan Visual Pecahan',
        score,
        correctCount,
        totalQuestions: TOTAL_QUESTIONS,
        maxStreak,
        starsEarned: stars,
      });
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    }
  }, [currentIndex, correctCount, maxStreak, onRecordResult, score]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (summary) return;
      if (isAnswered && e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAnswered, handleNext, summary]);

  if (summary) {
    return (
      <RoundSummary
        summary={summary}
        onPlayAgain={() => {
          sound.playClick();
          startNewRound(difficulty);
        }}
        onBackHome={() => {
          sound.playClick();
          onBackHome();
        }}
      />
    );
  }

  const progressPct = ((currentIndex + (isAnswered ? 1 : 0)) / TOTAL_QUESTIONS) * 100;

  return (
    <div className="max-w-5xl mx-auto">
      <GameToolbar
        title="Tantangan Visual Pecahan"
        difficulty={difficulty}
        onDifficultyChange={handleDifficultyChange}
        shape={shape}
        onShapeChange={(s) => {
          sound.playClick();
          setShape(s);
        }}
        muted={muted}
        onToggleMute={onToggleMute}
        score={score}
        streak={streak}
        progressText={`Soal ${currentIndex + 1} / ${TOTAL_QUESTIONS}`}
      />

      {/* Clean Progress Bar */}
      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden mb-6">
        <div
          className="h-full bg-sky-600 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Main Play Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Zone: Target Question */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-between text-center">
          <div className="w-full">
            <p className="text-xs font-semibold tracking-wide text-sky-700 mb-2">
              {currentQ.targetDisplayType === 'VISUAL'
                ? 'Amati bagian yang berwarna'
                : 'Cari gambar yang nilainya sama'}
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 text-balance">
              Manakah pecahan yang senilai?
            </h2>
          </div>

          <div className="my-8 flex flex-col items-center justify-center gap-5">
            {currentQ.targetDisplayType === 'VISUAL' ? (
              <>
                <FractionVisual
                  numerator={currentQ.target.numerator}
                  denominator={currentQ.target.denominator}
                  shape={shape}
                  tone="orange"
                  size="lg"
                  showPartLabels={difficulty === 'MUDAH'}
                />
                <div className="flex items-center gap-3 text-slate-700">
                  <span className="text-sm font-medium text-slate-500">
                    Nilai pecahan:
                  </span>
                  <FractionDisplay
                    numerator={currentQ.target.numerator}
                    denominator={currentQ.target.denominator}
                    size="md"
                    className="text-slate-900"
                  />
                </div>
              </>
            ) : (
              <div className="py-6 px-10 rounded-2xl bg-slate-50 border border-slate-200">
                <FractionDisplay
                  numerator={currentQ.target.numerator}
                  denominator={currentQ.target.denominator}
                  size="xl"
                  className="text-slate-900"
                />
              </div>
            )}
          </div>

          <div className="w-full pt-4 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-500">
            <HelpCircle className="w-4 h-4 text-slate-400 shrink-0" />
            <span>
              Pecahan senilai memiliki besar bagian yang sama persis.
            </span>
          </div>
        </div>

        {/* Right Zone: 4 Tactile Options */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrectOption = idx === currentQ.correctIndex;

              let cardClasses =
                'bg-white border-slate-200 hover:border-sky-400 hover:bg-sky-50/40 text-slate-900';

              if (isAnswered) {
                if (isCorrectOption) {
                  cardClasses =
                    'bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-500/30';
                } else if (isSelected && !isCorrectOption) {
                  cardClasses =
                    'bg-rose-50 border-rose-400 text-rose-950 ring-2 ring-rose-400/30';
                } else {
                  cardClasses = 'bg-slate-50 border-slate-200 opacity-60';
                }
              }

              const showVisualInOption =
                currentQ.targetDisplayType === 'NUMBER' || isAnswered;

              return (
                <button
                  key={`${opt.numerator}-${opt.denominator}-${idx}`}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`min-h-[136px] p-5 rounded-2xl border-2 transition-all duration-150 flex flex-col items-center justify-center gap-3 text-center cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${cardClasses}`}
                >
                  <div className="flex items-center justify-center gap-5">
                    {showVisualInOption && (
                      <FractionVisual
                        numerator={opt.numerator}
                        denominator={opt.denominator}
                        shape={shape}
                        tone={
                          isAnswered && isCorrectOption
                            ? 'emerald'
                            : isAnswered && isSelected
                              ? 'amber'
                              : 'sky'
                        }
                        size="sm"
                      />
                    )}
                    <FractionDisplay
                      numerator={opt.numerator}
                      denominator={opt.denominator}
                      size="lg"
                    />
                  </div>

                  {isAnswered && isCorrectOption && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4" />
                      Senilai
                    </span>
                  )}
                  {isAnswered && isSelected && !isCorrectOption && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700">
                      <XCircle className="w-4 h-4" />
                      Belum Tepat
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Feedback Banner */}
          {isAnswered && (
            <div
              role="status"
              className={`rounded-2xl p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-opacity duration-200 ${
                isCorrect
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-rose-50 border-rose-200 text-rose-950'
              }`}
            >
              <div className="flex items-start gap-3">
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-bold text-sm">
                    {isCorrect
                      ? 'Benar! Kamu hebat'
                      : 'Belum tepat, ayo perhatikan gambarnya'}
                  </p>
                  <p className="text-sm mt-0.5 opacity-90">
                    {currentQ.explanation}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-xl hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              >
                <span>
                  {currentIndex + 1 >= TOTAL_QUESTIONS
                    ? 'Lihat Hasil'
                    : 'Soal Berikutnya'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
