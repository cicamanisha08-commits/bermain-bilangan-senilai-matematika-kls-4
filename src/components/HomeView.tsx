import React, { useState } from 'react';
import {
  ArrowRight,
  Blocks,
  Calculator,
  Grid2x2,
  PieChart,
  Star,
} from 'lucide-react';
import { GameView, PlayerProgress } from '../types/game';
import { FractionDisplay } from './FractionDisplay';
import { FractionVisual } from './FractionVisual';

interface HomeViewProps {
  progress: PlayerProgress;
  onSelectMode: (view: GameView) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  progress,
  onSelectMode,
}) => {
  const [heroImgError, setHeroImgError] = useState(false);
  const [labImgError, setLabImgError] = useState(false);

  const totalStars =
    progress.visualMatch.bestStars +
    progress.fillBlank.bestStars +
    progress.memoryPairs.bestStars;

  const totalCompleted =
    progress.visualMatch.completedCount +
    progress.fillBlank.completedCount +
    progress.memoryPairs.completedCount;

  const gameModes: {
    view: GameView;
    title: string;
    subtitle: string;
    description: string;
    icon: React.ReactNode;
    bestScore: number;
    bestStars: number;
    accentClass: string;
  }[] = [
    {
      view: 'VISUAL_MATCH',
      title: 'Tantangan Visual',
      subtitle: 'Model Pizza & Pita · 8 Soal',
      description:
        'Amati bagian gambar yang berwarna, lalu pilih pecahan yang memiliki besar bagian sama persis.',
      icon: <PieChart className="w-6 h-6 text-orange-600" />,
      bestScore: progress.visualMatch.bestScore,
      bestStars: progress.visualMatch.bestStars,
      accentClass: 'bg-orange-50 border-orange-200',
    },
    {
      view: 'FILL_BLANK',
      title: 'Lengkapi Angka',
      subtitle: 'Kali & Bagi · 8 Soal',
      description:
        'Temukan pembilang atau penyebut yang hilang dengan bantuan pratinjau visual langsung.',
      icon: <Calculator className="w-6 h-6 text-sky-600" />,
      bestScore: progress.fillBlank.bestScore,
      bestStars: progress.fillBlank.bestStars,
      accentClass: 'bg-sky-50 border-sky-200',
    },
    {
      view: 'MEMORY_PAIRS',
      title: 'Pasangan Kartu',
      subtitle: 'Papan Memori · 6 Pasang',
      description:
        'Buka dua kartu secara bergantian dan pasangkan pecahan senilai dengan langkah sesedikit mungkin.',
      icon: <Grid2x2 className="w-6 h-6 text-emerald-600" />,
      bestScore: progress.memoryPairs.bestScore,
      bestStars: progress.memoryPairs.bestStars,
      accentClass: 'bg-emerald-50 border-emerald-200',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-12">
      {/* Hero Section: Balanced 2-Column Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 flex flex-col justify-between">
          <div>
            <p className="text-sm font-medium text-sky-700 mb-3">
              Matematika Kelas 4 SD · Pecahan Senilai
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-bold text-slate-900 leading-[1.15] tracking-tight text-balance mb-4">
              Belajar Pecahan Senilai Lewat Permainan Visual
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl mb-8">
              Pahami mengapa dua pecahan berbeda angka bisa bernilai sama besar.
              Potong pizza, sejajarkan pita pecahan, dan taklukkan tiga mode
              permainan interaktif.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectMode('VISUAL_MATCH')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-sky-600 rounded-xl hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-sky-600"
            >
              <span>Mulai Tantangan Visual</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectMode('SANDBOX')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-slate-800 bg-slate-100 border border-slate-200 rounded-xl hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-500"
            >
              <Blocks className="w-4 h-4 text-sky-600" />
              <span>Buka Lab Pecahan</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl overflow-hidden min-h-[260px]">
          {!heroImgError ? (
            <img
              src="/src/assets/images/hero_fraction_pizza_1795767001368.jpg"
              alt="Ilustrasi meja belajar dengan pizza pecahan dan balok pecahan warna-warni"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="w-full h-full lg:h-full object-cover"
            />
          ) : (
            <div className="w-full h-full min-h-[280px] bg-slate-50 flex flex-col items-center justify-center p-8 gap-4">
              <div className="flex items-center gap-6">
                <FractionVisual
                  numerator={1}
                  denominator={2}
                  shape="CIRCLE"
                  tone="orange"
                  size="md"
                />
                <span className="text-3xl font-bold text-slate-400">=</span>
                <FractionVisual
                  numerator={2}
                  denominator={4}
                  shape="CIRCLE"
                  tone="sky"
                  size="md"
                />
              </div>
              <p className="text-sm font-medium text-slate-500">
                1/2 senilai dengan 2/4
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 4-Column Progress Strip */}
      <section
        aria-label="Ringkasan capaian bermain"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6"
      >
        <div className="lg:border-r lg:border-slate-200 lg:pr-4">
          <p className="text-xs font-medium text-slate-500 mb-1">
            Bintang Terkumpul
          </p>
          <p className="text-2xl font-bold font-mono tabular-nums text-amber-600 flex items-center gap-1.5">
            <Star className="w-5 h-5 text-amber-500" fill="currentColor" />
            <span>{totalStars} / 9</span>
          </p>
        </div>

        <div className="lg:border-r lg:border-slate-200 lg:pr-4">
          <p className="text-xs font-medium text-slate-500 mb-1">
            Ronde Selesai
          </p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {totalCompleted}x
          </p>
        </div>

        <div className="lg:border-r lg:border-slate-200 lg:pr-4">
          <p className="text-xs font-medium text-slate-500 mb-1">
            Rekor Tantangan Visual
          </p>
          <p className="text-2xl font-bold font-mono tabular-nums text-sky-700">
            {progress.visualMatch.bestScore}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-500 mb-1">
            Rekor Lengkapi Angka
          </p>
          <p className="text-2xl font-bold font-mono tabular-nums text-emerald-700">
            {progress.fillBlank.bestScore}
          </p>
        </div>
      </section>

      {/* Game Modes Section */}
      <section aria-labelledby="modes-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2
              id="modes-heading"
              className="text-2xl font-bold text-slate-900"
            >
              Pilih Mode Permainan
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Setiap mode memiliki tingkat Mudah, Sedang, dan Tantangan.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {gameModes.map((mode) => (
            <div
              key={mode.view}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between hover:border-sky-300 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div
                    className={`w-12 h-12 rounded-xl border flex items-center justify-center ${mode.accentClass}`}
                  >
                    {mode.icon}
                  </div>
                  <div className="flex items-center gap-1 text-xs font-mono tabular-nums text-slate-500">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-4 h-4 ${
                          s <= mode.bestStars
                            ? 'text-amber-500'
                            : 'text-slate-200'
                        }`}
                        fill="currentColor"
                      />
                    ))}
                  </div>
                </div>

                <p className="text-xs font-medium text-slate-500 mb-1">
                  {mode.subtitle}
                </p>
                <h3 className="text-xl font-bold text-slate-900 mb-2">
                  {mode.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  {mode.description}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-slate-500 font-mono tabular-nums">
                  Skor Terbaik: {mode.bestScore}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectMode(mode.view)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-slate-900 rounded-xl hover:bg-sky-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
                >
                  <span>Mainkan</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Lab Pecahan Spotlight */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 min-h-[220px] bg-slate-100">
          {!labImgError ? (
            <img
              src="/src/assets/images/lab_fraction_blocks_1795767002544.jpg"
              alt="Balok dan lingkaran pecahan Montessori di atas meja belajar"
              referrerPolicy="no-referrer"
              onError={() => setLabImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-8">
              <FractionVisual
                numerator={2}
                denominator={3}
                shape="BAR"
                tone="sky"
                size="lg"
              />
            </div>
          )}
        </div>

        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <p className="text-xs font-semibold text-sky-700 mb-2">
            Eksperimen Bebas · Tanpa Batas Waktu
          </p>
          <h2 className="text-2xl font-bold text-slate-900 mb-3 text-balance">
            Lab Eksplorasi Pecahan Senilai
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6 max-w-xl">
            Cocok untuk belajar bersama guru atau orang tua. Geser pembilang dan
            penyebut untuk membandingkan dua pecahan sekaligus melalui pita
            pecahan sejajar, pizza lingkaran, dan perkalian silang.
          </p>
          <div>
            <button
              type="button"
              onClick={() => onSelectMode('SANDBOX')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-sky-600 rounded-xl hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-sky-600"
            >
              <Blocks className="w-4 h-4" />
              <span>Buka Lab Pecahan</span>
            </button>
          </div>
        </div>
      </section>

      {/* Quick Grade 4 Concept Summary */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="max-w-2xl mb-6">
          <h2 className="text-xl font-bold text-slate-900 mb-1.5">
            Ingat Kembali: Apa Itu Pecahan Senilai?
          </h2>
          <p className="text-sm text-slate-600">
            Pecahan senilai adalah pecahan yang dituliskan dengan angka berbeda,
            tetapi memiliki nilai atau luas bagian yang sama besar.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-4">
            <FractionVisual
              numerator={1}
              denominator={2}
              shape="CIRCLE"
              tone="orange"
              size="sm"
            />
            <div>
              <FractionDisplay numerator={1} denominator={2} size="md" />
              <p className="text-xs text-slate-500 mt-1">1 dari 2 bagian</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <FractionVisual
              numerator={2}
              denominator={4}
              shape="CIRCLE"
              tone="sky"
              size="sm"
            />
            <div>
              <FractionDisplay numerator={2} denominator={4} size="md" />
              <p className="text-xs text-slate-500 mt-1">
                Dikali 2 atas & bawah
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <FractionVisual
              numerator={3}
              denominator={6}
              shape="CIRCLE"
              tone="emerald"
              size="sm"
            />
            <div>
              <FractionDisplay numerator={3} denominator={6} size="md" />
              <p className="text-xs text-slate-500 mt-1">
                Dikali 3 atas & bawah
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
