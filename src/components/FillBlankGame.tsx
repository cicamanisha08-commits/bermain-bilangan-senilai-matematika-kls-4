import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Delete,
  Lightbulb,
  XCircle,
} from 'lucide-react';
import {
  Difficulty,
  FillBlankQuestion,
  RoundSummaryData,
  VisualShape,
} from '../types/game';
import { generateFillBlankQuestions } from '../utils/fractions';
import { sound } from '../utils/sound';
import { FractionDisplay } from './FractionDisplay';
import { FractionVisual } from './FractionVisual';
import { GameToolbar } from './GameToolbar';
import { RoundSummary } from './RoundSummary';

interface FillBlankGameProps {
  muted: boolean;
  onToggleMute: () => void;
  onRecordResult: (score: number, stars: number) => void;
  onBackHome: () => void;
}

const TOTAL_QUESTIONS = 8;

export const FillBlankGame: React.FC<FillBlankGameProps> = ({
  muted,
  onToggleMute,
  onRecordResult,
  onBackHome,
}) => {
  const [difficulty, setDifficulty] = useState<Difficulty>('MUDAH');
  const [shape, setShape] = useState<VisualShape>('BAR');
  const [questions, setQuestions] = useState<FillBlankQuestion[]>(() =>
    generateFillBlankQuestions('MUDAH', TOTAL_QUESTIONS)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [summary, setSummary] = useState<RoundSummaryData | null>(null);

  const startNewRound = useCallback((diff: Difficulty) => {
    setQuestions(generateFillBlankQuestions(diff, TOTAL_QUESTIONS));
    setCurrentIndex(0);
    setInputValue('');
    setShowHint(false);
    setSubmitted(false);
    setIsCorrect(false);
    setScore(0);
    setCorrectCount(0);
    setStreak(0);
    setMaxStreak(0);
    setSummary(null);
  }, []);

  const currentQ = questions[currentIndex];

  const handleDigit = useCallback(
    (digit: string) => {
      if (submitted) return;
      sound.playClick();
      setInputValue((prev) => (prev.length < 2 ? prev + digit : prev));
    },
    [submitted]
  );

  const handleBackspace = useCallback(() => {
    if (submitted) return;
    sound.playClick();
    setInputValue((prev) => prev.slice(0, -1));
  }, [submitted]);

  const handleSubmit = useCallback(() => {
    if (submitted || !inputValue) return;
    const numericAnswer = parseInt(inputValue, 10);
    const correct = numericAnswer === currentQ.expectedValue;
    setSubmitted(true);
    setIsCorrect(correct);

    if (correct) {
      sound.playCorrect();
      const nextStreak = streak + 1;
      const basePoints = showHint ? 10 : 15;
      const streakBonus = nextStreak >= 3 ? 5 : 0;
      setScore((prev) => prev + basePoints + streakBonus);
      setCorrectCount((prev) => prev + 1);
      setStreak(nextStreak);
      setMaxStreak((prev) => Math.max(prev, nextStreak));
    } else {
      sound.playWrong();
      setStreak(0);
    }
  }, [currentQ.expectedValue, inputValue, showHint, streak, submitted]);

  const handleNext = useCallback(() => {
    sound.playClick();
    if (currentIndex + 1 >= TOTAL_QUESTIONS) {
      const stars = correctCount >= 7 ? 3 : correctCount >= 5 ? 2 : 1;
      sound.playVictory();
      onRecordResult(score, stars);
      setSummary({
        modeTitle: 'Lengkapi Angka Pecahan Senilai',
        score,
        correctCount,
        totalQuestions: TOTAL_QUESTIONS,
        maxStreak,
        starsEarned: stars,
      });
    } else {
      setCurrentIndex((prev) => prev + 1);
      setInputValue('');
      setShowHint(false);
      setSubmitted(false);
      setIsCorrect(false);
    }
  }, [correctCount, currentIndex, maxStreak, onRecordResult, score]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (summary) return;
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (submitted) {
          handleNext();
        } else {
          handleSubmit();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBackspace, handleDigit, handleNext, handleSubmit, submitted, summary]);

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

  const parsedNum = inputValue ? parseInt(inputValue, 10) : 0;
  const previewRightNumerator =
    currentQ.missingField === 'numerator'
      ? Math.min(20, Math.max(0, parsedNum))
      : currentQ.right.numerator;
  const previewRightDenominator =
    currentQ.missingField === 'denominator'
      ? Math.min(24, Math.max(1, parsedNum || currentQ.right.denominator))
      : currentQ.right.denominator;

  const opSymbol = currentQ.operation === 'MULTIPLY' ? '×' : '÷';
  const progressPct = ((currentIndex + (submitted ? 1 : 0)) / TOTAL_QUESTIONS) * 100;

  return (
    <div className="max-w-5xl mx-auto">
      <GameToolbar
        title="Lengkapi Angka Pecahan Senilai"
        difficulty={difficulty}
        onDifficultyChange={(d) => {
          sound.playClick();
          setDifficulty(d);
          startNewRound(d);
        }}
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

      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden mb-6">
        <div
          className="h-full bg-sky-600 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Zone: Equation & Dynamic Visual Comparison */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-semibold text-sky-700 mb-1">
                  {currentQ.missingField === 'numerator'
                    ? 'Isi pembilang (angka atas) yang hilang'
                    : 'Isi penyebut (angka bawah) yang hilang'}
                </p>
                <h2 className="text-xl font-bold text-slate-900">
                  Lengkapi agar kedua pecahan senilai
                </h2>
              </div>

              {!submitted && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setShowHint(true);
                  }}
                  disabled={showHint}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    showHint
                      ? 'bg-amber-50 border-amber-200 text-amber-800 cursor-default'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-amber-50 hover:border-amber-300'
                  }`}
                >
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  <span>{showHint ? 'Petunjuk Aktif' : 'Petunjuk'}</span>
                </button>
              )}
            </div>

            {/* Equation Display */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center gap-4 mb-6">
              {showHint && (
                <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-amber-800 bg-amber-100/80 px-3 py-1 rounded-lg">
                  <span>
                    Aturan: Pembilang dan penyebut sama-sama{' '}
                    {currentQ.operation === 'MULTIPLY' ? 'dikali' : 'dibagi'}{' '}
                    <span className="font-mono font-bold">
                      {opSymbol} {currentQ.factor}
                    </span>
                  </span>
                </div>
              )}

              <div className="flex items-center justify-center gap-6 sm:gap-10">
                <FractionDisplay
                  numerator={currentQ.left.numerator}
                  denominator={currentQ.left.denominator}
                  size="xl"
                  className="text-slate-900"
                />

                <span className="text-3xl sm:text-4xl font-bold text-slate-400">
                  =
                </span>

                <FractionDisplay
                  numerator={
                    currentQ.missingField === 'numerator'
                      ? inputValue || '?'
                      : currentQ.right.numerator
                  }
                  denominator={
                    currentQ.missingField === 'denominator'
                      ? inputValue || '?'
                      : currentQ.right.denominator
                  }
                  size="xl"
                  highlightMissing={submitted ? null : currentQ.missingField}
                  className={
                    submitted
                      ? isCorrect
                        ? 'text-emerald-700'
                        : 'text-rose-700'
                      : 'text-slate-900'
                  }
                />
              </div>
            </div>

            {/* Live Visual Comparison */}
            <div className="space-y-4">
              <p className="text-xs font-semibold text-slate-500">
                Pratinjau Visual Langsung
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col items-center gap-3">
                  <span className="text-xs font-semibold text-slate-600">
                    Pecahan Kiri ({currentQ.left.numerator}/
                    {currentQ.left.denominator})
                  </span>
                  <FractionVisual
                    numerator={currentQ.left.numerator}
                    denominator={currentQ.left.denominator}
                    shape={shape}
                    tone="orange"
                    size="md"
                  />
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col items-center gap-3">
                  <span className="text-xs font-semibold text-slate-600">
                    Jawabanmu ({previewRightNumerator}/
                    {currentQ.missingField === 'denominator' && !inputValue
                      ? '?'
                      : previewRightDenominator}
                    )
                  </span>
                  {currentQ.missingField === 'denominator' && !inputValue ? (
                    <div className="h-12 flex items-center justify-center text-xs text-slate-400 font-medium">
                      Ketik penyebut untuk melihat gambar
                    </div>
                  ) : (
                    <FractionVisual
                      numerator={previewRightNumerator}
                      denominator={previewRightDenominator}
                      shape={shape}
                      tone={
                        submitted ? (isCorrect ? 'emerald' : 'amber') : 'sky'
                      }
                      size="md"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>

          {submitted && (
            <div
              role="status"
              className={`mt-6 rounded-xl p-4 border flex items-start gap-3 ${
                isCorrect
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-rose-50 border-rose-200 text-rose-950'
              }`}
            >
              {isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div className="text-sm">
                <p className="font-bold">
                  {isCorrect
                    ? 'Tepat Sekali!'
                    : `Jawaban yang benar adalah ${currentQ.expectedValue}`}
                </p>
                <p className="mt-0.5 opacity-90">{currentQ.explanation}</p>
              </div>
            </div>
          )}
        </div>

        {/* Right Zone: Tactile Number Pad */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-700 mb-3">
              Masukkan Angka (atau ketik di keyboard)
            </p>
            <div className="grid grid-cols-3 gap-2.5 mb-4">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  disabled={submitted}
                  onClick={() => handleDigit(digit)}
                  className="h-14 rounded-xl bg-slate-50 border border-slate-200 text-xl font-bold font-mono tabular-nums text-slate-900 hover:bg-sky-50 hover:border-sky-300 active:scale-95 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
                >
                  {digit}
                </button>
              ))}

              <button
                type="button"
                disabled={submitted || !inputValue}
                onClick={() => {
                  sound.playClick();
                  setInputValue('');
                }}
                className="h-14 rounded-xl bg-slate-100 border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
              >
                Hapus
              </button>

              <button
                type="button"
                disabled={submitted}
                onClick={() => handleDigit('0')}
                className="h-14 rounded-xl bg-slate-50 border border-slate-200 text-xl font-bold font-mono tabular-nums text-slate-900 hover:bg-sky-50 hover:border-sky-300 active:scale-95 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
              >
                0
              </button>

              <button
                type="button"
                disabled={submitted || !inputValue}
                onClick={handleBackspace}
                aria-label="Hapus satu angka"
                className="h-14 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
              >
                <Delete className="w-5 h-5" />
              </button>
            </div>
          </div>

          {!submitted ? (
            <button
              type="button"
              disabled={!inputValue}
              onClick={handleSubmit}
              className="w-full py-3.5 px-6 rounded-xl text-base font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-sky-600"
            >
              Periksa Jawaban
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="w-full py-3.5 px-6 rounded-xl text-base font-semibold text-white bg-slate-900 hover:bg-slate-800 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-900"
            >
              <span>
                {currentIndex + 1 >= TOTAL_QUESTIONS
                  ? 'Lihat Hasil'
                  : 'Soal Berikutnya'}
              </span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
