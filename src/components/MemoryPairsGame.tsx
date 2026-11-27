import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import {
  Difficulty,
  MemoryCardItem,
  RoundSummaryData,
} from '../types/game';
import { areEquivalent, generateMemoryDeck } from '../utils/fractions';
import { sound } from '../utils/sound';
import { FractionDisplay } from './FractionDisplay';
import { FractionVisual } from './FractionVisual';
import { GameToolbar } from './GameToolbar';
import { RoundSummary } from './RoundSummary';

interface MemoryPairsGameProps {
  muted: boolean;
  onToggleMute: () => void;
  onRecordResult: (score: number, stars: number) => void;
  onBackHome: () => void;
}

export const MemoryPairsGame: React.FC<MemoryPairsGameProps> = ({
  muted,
  onToggleMute,
  onRecordResult,
  onBackHome,
}) => {
  const [difficulty, setDifficulty] = useState<Difficulty>('MUDAH');
  const [cards, setCards] = useState<MemoryCardItem[]>(() =>
    generateMemoryDeck('MUDAH')
  );
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [isChecking, setIsChecking] = useState(false);
  const [moves, setMoves] = useState(0);
  const [pairsFound, setPairsFound] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [lastMatchMessage, setLastMatchMessage] = useState<string | null>(null);
  const [summary, setSummary] = useState<RoundSummaryData | null>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const resetGame = useCallback((diff: Difficulty) => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setCards(generateMemoryDeck(diff));
    setFlippedIds([]);
    setIsChecking(false);
    setMoves(0);
    setPairsFound(0);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setLastMatchMessage(null);
    setSummary(null);
  }, []);

  const handleCardClick = (clickedCard: MemoryCardItem) => {
    if (
      isChecking ||
      clickedCard.isFlipped ||
      clickedCard.isMatched ||
      flippedIds.includes(clickedCard.id)
    ) {
      return;
    }

    sound.playFlip();
    const nextFlipped = [...flippedIds, clickedCard.id];
    setFlippedIds(nextFlipped);

    setCards((prev) =>
      prev.map((c) =>
        c.id === clickedCard.id ? { ...c, isFlipped: true } : c
      )
    );

    if (nextFlipped.length === 2) {
      setIsChecking(true);
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      const firstCard = cards.find((c) => c.id === nextFlipped[0]);
      const secondCard = clickedCard;

      if (firstCard && areEquivalent(firstCard.fraction, secondCard.fraction)) {
        const nextStreak = streak + 1;
        const pointsEarned = 20 + (nextStreak >= 2 ? 5 : 0);
        const nextScore = score + pointsEarned;
        const nextPairs = pairsFound + 1;
        const nextMaxStreak = Math.max(maxStreak, nextStreak);

        setScore(nextScore);
        setStreak(nextStreak);
        setMaxStreak(nextMaxStreak);
        setPairsFound(nextPairs);
        setLastMatchMessage(
          `Cocok! ${firstCard.fraction.numerator}/${firstCard.fraction.denominator} senilai dengan ${secondCard.fraction.numerator}/${secondCard.fraction.denominator}`
        );

        timeoutRef.current = window.setTimeout(() => {
          sound.playCorrect();
          setCards((prev) =>
            prev.map((c) =>
              c.id === firstCard.id || c.id === secondCard.id
                ? { ...c, isMatched: true, isFlipped: true }
                : c
            )
          );
          setFlippedIds([]);
          setIsChecking(false);

          if (nextPairs === 6) {
            const stars = nextMoves <= 9 ? 3 : nextMoves <= 13 ? 2 : 1;
            sound.playVictory();
            onRecordResult(nextScore, stars);
            setSummary({
              modeTitle: 'Pasangan Kartu Senilai',
              score: nextScore,
              correctCount: 6,
              totalQuestions: 6,
              maxStreak: nextMaxStreak,
              starsEarned: stars,
              extraMetricLabel: 'Total Langkah',
              extraMetricValue: `${nextMoves}`,
            });
          }
        }, 320);
      } else {
        setStreak(0);
        timeoutRef.current = window.setTimeout(() => {
          sound.playWrong();
          setCards((prev) =>
            prev.map((c) =>
              c.id === nextFlipped[0] || c.id === nextFlipped[1]
                ? { ...c, isFlipped: false }
                : c
            )
          );
          setFlippedIds([]);
          setIsChecking(false);
        }, 850);
      }
    }
  };

  if (summary) {
    return (
      <RoundSummary
        summary={summary}
        onPlayAgain={() => {
          sound.playClick();
          resetGame(difficulty);
        }}
        onBackHome={() => {
          sound.playClick();
          onBackHome();
        }}
      />
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <GameToolbar
        title="Pasangan Kartu Senilai"
        difficulty={difficulty}
        onDifficultyChange={(d) => {
          sound.playClick();
          setDifficulty(d);
          resetGame(d);
        }}
        muted={muted}
        onToggleMute={onToggleMute}
        score={score}
        streak={streak}
        progressText={`Pasangan: ${pairsFound} / 6 · Langkah: ${moves}`}
      />

      {/* Info & Reset Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 px-1">
        <div className="flex items-center gap-2 text-sm">
          {lastMatchMessage ? (
            <span className="inline-flex items-center gap-2 text-emerald-700 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {lastMatchMessage}
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 text-slate-600">
              <Sparkles className="w-4 h-4 text-sky-600 shrink-0" />
              Buka dua kartu yang memiliki nilai pecahan senilai.
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            resetGame(difficulty);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Acak Ulang Kartu
        </button>
      </div>

      {/* 4x3 Card Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
        {cards.map((card, idx) => {
          const revealed = card.isFlipped || card.isMatched;

          return (
            <button
              key={card.id}
              type="button"
              disabled={revealed || isChecking}
              onClick={() => handleCardClick(card)}
              aria-label={
                revealed
                  ? `Kartu terbuka: ${card.fraction.numerator} per ${card.fraction.denominator}`
                  : `Kartu tertutup nomor ${idx + 1}`
              }
              className={`min-h-[140px] sm:min-h-[164px] rounded-2xl border-2 p-4 flex flex-col items-center justify-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                card.isMatched
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950 cursor-default'
                  : revealed
                    ? 'bg-white border-sky-500 text-slate-900 shadow-sm cursor-default'
                    : 'bg-sky-600 border-sky-700 text-white hover:bg-sky-700 active:scale-[0.98] cursor-pointer'
              }`}
            >
              {!revealed ? (
                <div className="flex flex-col items-center gap-2 select-none">
                  <span className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center font-display text-lg font-bold">
                    ?
                  </span>
                  <span className="text-xs font-medium text-sky-100 font-mono">
                    Kartu {idx + 1}
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-2">
                  {card.cardType === 'VISUAL' ? (
                    <FractionVisual
                      numerator={card.fraction.numerator}
                      denominator={card.fraction.denominator}
                      shape={card.visualShape}
                      tone={card.isMatched ? 'emerald' : 'orange'}
                      size="sm"
                    />
                  ) : (
                    <FractionDisplay
                      numerator={card.fraction.numerator}
                      denominator={card.fraction.denominator}
                      size="lg"
                    />
                  )}

                  {card.isMatched && (
                    <span className="text-xs font-semibold text-emerald-700">
                      {card.fraction.numerator}/{card.fraction.denominator} · Cocok
                    </span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
