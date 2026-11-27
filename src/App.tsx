/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { FillBlankGame } from './components/FillBlankGame';
import { FractionSandbox } from './components/FractionSandbox';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { MemoryPairsGame } from './components/MemoryPairsGame';
import { VisualMatchGame } from './components/VisualMatchGame';
import { GameView, PlayerProgress } from './types/game';
import { sound } from './utils/sound';

const STORAGE_KEY = 'ruang_pecahan_progress_v1';

const DEFAULT_PROGRESS: PlayerProgress = {
  visualMatch: { bestScore: 0, bestStars: 0, completedCount: 0 },
  fillBlank: { bestScore: 0, bestStars: 0, completedCount: 0 },
  memoryPairs: { bestScore: 0, bestStars: 0, completedCount: 0 },
};

function loadProgress(): PlayerProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      visualMatch: parsed.visualMatch ?? DEFAULT_PROGRESS.visualMatch,
      fillBlank: parsed.fillBlank ?? DEFAULT_PROGRESS.fillBlank,
      memoryPairs: parsed.memoryPairs ?? DEFAULT_PROGRESS.memoryPairs,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const [currentView, setCurrentView] = useState<GameView>('HOME');
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState<PlayerProgress>(loadProgress);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage write errors in restricted contexts
    }
  }, [progress]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      sound.setMuted(next);
      if (!next) {
        sound.playClick();
      }
      return next;
    });
  }, []);

  const recordModeResult = useCallback(
    (
      modeKey: keyof PlayerProgress,
      score: number,
      stars: number
    ) => {
      setProgress((prev) => {
        const current = prev[modeKey];
        return {
          ...prev,
          [modeKey]: {
            bestScore: Math.max(current.bestScore, score),
            bestStars: Math.max(current.bestStars, stars),
            completedCount: current.completedCount + 1,
          },
        };
      });
    },
    []
  );

  const handleNavigate = (view: GameView) => {
    sound.playClick();
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header currentView={currentView} onNavigate={handleNavigate} />

      <main className="flex-1 w-full px-4 sm:px-6 py-8 sm:py-10">
        {currentView === 'HOME' && (
          <HomeView progress={progress} onSelectMode={handleNavigate} />
        )}

        {currentView === 'VISUAL_MATCH' && (
          <VisualMatchGame
            muted={muted}
            onToggleMute={handleToggleMute}
            onRecordResult={(score, stars) =>
              recordModeResult('visualMatch', score, stars)
            }
            onBackHome={() => handleNavigate('HOME')}
          />
        )}

        {currentView === 'FILL_BLANK' && (
          <FillBlankGame
            muted={muted}
            onToggleMute={handleToggleMute}
            onRecordResult={(score, stars) =>
              recordModeResult('fillBlank', score, stars)
            }
            onBackHome={() => handleNavigate('HOME')}
          />
        )}

        {currentView === 'MEMORY_PAIRS' && (
          <MemoryPairsGame
            muted={muted}
            onToggleMute={handleToggleMute}
            onRecordResult={(score, stars) =>
              recordModeResult('memoryPairs', score, stars)
            }
            onBackHome={() => handleNavigate('HOME')}
          />
        )}

        {currentView === 'SANDBOX' && (
          <FractionSandbox muted={muted} onToggleMute={handleToggleMute} />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>Ruang Pecahan · Media Belajar Matematika Kelas 4 SD</span>
          <span>Materi Pecahan Senilai</span>
        </div>
      </footer>
    </div>
  );
}
