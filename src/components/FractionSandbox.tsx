import React, { useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  RotateCcw,
  Scale,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Fraction } from '../types/game';
import {
  areEquivalent,
  compareFractions,
  gcd,
  simplifyFraction,
} from '../utils/fractions';
import { sound } from '../utils/sound';
import { FractionDisplay } from './FractionDisplay';
import { FractionVisual } from './FractionVisual';

interface FractionSandboxProps {
  muted: boolean;
  onToggleMute: () => void;
}

export const FractionSandbox: React.FC<FractionSandboxProps> = ({
  muted,
  onToggleMute,
}) => {
  const [fracA, setFracA] = useState<Fraction>({ numerator: 1, denominator: 2 });
  const [fracB, setFracB] = useState<Fraction>({ numerator: 2, denominator: 4 });

  const isEq = areEquivalent(fracA, fracB);
  const cmp = compareFractions(fracA, fracB);
  const simplifiedA = simplifyFraction(fracA);

  const updateA = (num: number, den: number) => {
    const safeDen = Math.max(2, Math.min(12, den));
    const safeNum = Math.max(1, Math.min(safeDen, num));
    sound.playClick();
    setFracA({ numerator: safeNum, denominator: safeDen });
  };

  const updateB = (num: number, den: number) => {
    const safeDen = Math.max(2, Math.min(12, den));
    const safeNum = Math.max(1, Math.min(safeDen, num));
    sound.playClick();
    setFracB({ numerator: safeNum, denominator: safeDen });
  };

  const applyMultiplierFromA = (factor: number) => {
    const targetDen = fracA.denominator * factor;
    if (targetDen <= 16) {
      sound.playCorrect();
      setFracB({
        numerator: fracA.numerator * factor,
        denominator: targetDen,
      });
    }
  };

  const commonDivisorA = gcd(fracA.numerator, fracA.denominator);
  const crossLeft = fracA.numerator * fracB.denominator;
  const crossRight = fracB.numerator * fracA.denominator;

  return (
    <div className="max-w-6xl mx-auto">
      {/* Sandbox Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:px-6 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Lab Eksplorasi Pecahan Senilai
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Ubah pembilang dan penyebut atau klik langsung potongan pizza dan pita untuk melihat kesamaannya.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setFracA({ numerator: 1, denominator: 2 });
              setFracB({ numerator: 2, denominator: 4 });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-xl hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Atur Ulang
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-xl hover:bg-slate-200 transition-colors cursor-pointer"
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

      {/* Two-Zone Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone (60%+): Interactive Visual Stage */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-8">
          {/* Equivalence Result Banner (Dual-coded: icon + explicit text) */}
          <div
            role="status"
            className={`rounded-xl p-4 border flex items-center justify-between gap-4 ${
              isEq
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-amber-50 border-amber-300 text-amber-950'
            }`}
          >
            <div className="flex items-center gap-3">
              {isEq ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              ) : (
                <Scale className="w-6 h-6 text-amber-600 shrink-0" />
              )}
              <div>
                <p className="font-bold text-sm sm:text-base">
                  {isEq
                    ? `SENILAI · ${fracA.numerator}/${fracA.denominator} = ${fracB.numerator}/${fracB.denominator}`
                    : cmp > 0
                      ? `TIDAK SENILAI · ${fracA.numerator}/${fracA.denominator} lebih besar dari ${fracB.numerator}/${fracB.denominator}`
                      : `TIDAK SENILAI · ${fracA.numerator}/${fracA.denominator} lebih kecil dari ${fracB.numerator}/${fracB.denominator}`}
                </p>
                <p className="text-xs sm:text-sm opacity-90 mt-0.5">
                  {isEq
                    ? 'Kedua bagian yang berwarna memiliki panjang dan luas yang sama persis.'
                    : 'Panjang pita dan luas lingkaran yang berwarna belum sama.'}
                </p>
              </div>
            </div>
          </div>

          {/* Aligned Pita Pecahan Comparison */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-slate-700">
              1. Perbandingan Pita Pecahan Sejajar
            </h2>

            <div className="space-y-4 bg-slate-50 border border-slate-200 rounded-xl p-5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                <div className="w-24 shrink-0 flex items-center gap-2">
                  <span className="text-xs font-semibold text-orange-700">
                    Pecahan A
                  </span>
                  <span className="font-mono text-sm font-bold text-slate-900">
                    {fracA.numerator}/{fracA.denominator}
                  </span>
                </div>
                <div className="flex-1">
                  <FractionVisual
                    numerator={fracA.numerator}
                    denominator={fracA.denominator}
                    shape="BAR"
                    tone="orange"
                    size="lg"
                    interactive
                    showPartLabels
                    onSelectSliceCount={(n) =>
                      updateA(Math.max(1, n), fracA.denominator)
                    }
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                <div className="w-24 shrink-0 flex items-center gap-2">
                  <span className="text-xs font-semibold text-sky-700">
                    Pecahan B
                  </span>
                  <span className="font-mono text-sm font-bold text-slate-900">
                    {fracB.numerator}/{fracB.denominator}
                  </span>
                </div>
                <div className="flex-1">
                  <FractionVisual
                    numerator={fracB.numerator}
                    denominator={fracB.denominator}
                    shape="BAR"
                    tone="sky"
                    size="lg"
                    interactive
                    showPartLabels
                    onSelectSliceCount={(n) =>
                      updateB(Math.max(1, n), fracB.denominator)
                    }
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Side-by-Side Pizza Lingkaran Comparison */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-slate-700">
              2. Perbandingan Model Pizza Lingkaran (Klik potongan untuk mengubah)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col items-center gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-orange-700">
                    Pecahan A
                  </span>
                  <FractionDisplay
                    numerator={fracA.numerator}
                    denominator={fracA.denominator}
                    size="md"
                  />
                </div>
                <FractionVisual
                  numerator={fracA.numerator}
                  denominator={fracA.denominator}
                  shape="CIRCLE"
                  tone="orange"
                  size="lg"
                  interactive
                  showPartLabels
                  onSelectSliceCount={(n) =>
                    updateA(Math.max(1, n), fracA.denominator)
                  }
                />
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col items-center gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-sky-700">
                    Pecahan B
                  </span>
                  <FractionDisplay
                    numerator={fracB.numerator}
                    denominator={fracB.denominator}
                    size="md"
                  />
                </div>
                <FractionVisual
                  numerator={fracB.numerator}
                  denominator={fracB.denominator}
                  shape="CIRCLE"
                  tone="sky"
                  size="lg"
                  interactive
                  showPartLabels
                  onSelectSliceCount={(n) =>
                    updateB(Math.max(1, n), fracB.denominator)
                  }
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Zone (40%): Control & Concept Deck */}
        <div className="lg:col-span-5 space-y-5">
          {/* Controls for Fraction A */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Atur Pecahan A (Oranye)
              </h2>
              <span className="font-mono text-base font-bold text-orange-700 tabular-nums">
                {fracA.numerator}/{fracA.denominator}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1.5">
                  <label htmlFor="num-a">Pembilang (Bagian Diarsir)</label>
                  <span className="font-mono tabular-nums text-slate-900">
                    {fracA.numerator}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateA(fracA.numerator - 1, fracA.denominator)}
                    aria-label="Kurangi pembilang A"
                    className="w-9 h-9 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    id="num-a"
                    type="range"
                    min={1}
                    max={fracA.denominator}
                    value={fracA.numerator}
                    onChange={(e) =>
                      updateA(parseInt(e.target.value, 10), fracA.denominator)
                    }
                    className="flex-1 accent-orange-500 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => updateA(fracA.numerator + 1, fracA.denominator)}
                    aria-label="Tambah pembilang A"
                    className="w-9 h-9 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1.5">
                  <label htmlFor="den-a">Penyebut (Total Potongan)</label>
                  <span className="font-mono tabular-nums text-slate-900">
                    {fracA.denominator}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateA(fracA.numerator, fracA.denominator - 1)}
                    aria-label="Kurangi penyebut A"
                    className="w-9 h-9 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    id="den-a"
                    type="range"
                    min={2}
                    max={12}
                    value={fracA.denominator}
                    onChange={(e) =>
                      updateA(fracA.numerator, parseInt(e.target.value, 10))
                    }
                    className="flex-1 accent-orange-500 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => updateA(fracA.numerator, fracA.denominator + 1)}
                    aria-label="Tambah penyebut A"
                    className="w-9 h-9 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Equivalent Generators */}
            <div className="pt-3 border-t border-slate-100">
              <p className="text-xs font-medium text-slate-500 mb-2">
                Buat Pecahan B senilai dengan A secara otomatis:
              </p>
              <div className="flex flex-wrap gap-2">
                {[2, 3, 4].map((factor) => {
                  const disabled = fracA.denominator * factor > 16;
                  return (
                    <button
                      key={factor}
                      type="button"
                      disabled={disabled}
                      onClick={() => applyMultiplierFromA(factor)}
                      className="px-3 py-1.5 text-xs font-semibold font-mono rounded-lg bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      × {factor} ({fracA.numerator * factor}/
                      {fracA.denominator * factor})
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Controls for Fraction B */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Atur Pecahan B (Biru)
              </h2>
              <span className="font-mono text-base font-bold text-sky-700 tabular-nums">
                {fracB.numerator}/{fracB.denominator}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1.5">
                  <label htmlFor="num-b">Pembilang (Bagian Diarsir)</label>
                  <span className="font-mono tabular-nums text-slate-900">
                    {fracB.numerator}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateB(fracB.numerator - 1, fracB.denominator)}
                    aria-label="Kurangi pembilang B"
                    className="w-9 h-9 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    id="num-b"
                    type="range"
                    min={1}
                    max={fracB.denominator}
                    value={fracB.numerator}
                    onChange={(e) =>
                      updateB(parseInt(e.target.value, 10), fracB.denominator)
                    }
                    className="flex-1 accent-sky-600 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => updateB(fracB.numerator + 1, fracB.denominator)}
                    aria-label="Tambah pembilang B"
                    className="w-9 h-9 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1.5">
                  <label htmlFor="den-b">Penyebut (Total Potongan)</label>
                  <span className="font-mono tabular-nums text-slate-900">
                    {fracB.denominator}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateB(fracB.numerator, fracB.denominator - 1)}
                    aria-label="Kurangi penyebut B"
                    className="w-9 h-9 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    id="den-b"
                    type="range"
                    min={2}
                    max={12}
                    value={fracB.denominator}
                    onChange={(e) =>
                      updateB(fracB.numerator, parseInt(e.target.value, 10))
                    }
                    className="flex-1 accent-sky-600 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => updateB(fracB.numerator, fracB.denominator + 1)}
                    aria-label="Tambah penyebut B"
                    className="w-9 h-9 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Mathematical Proof Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
            <h3 className="text-sm font-bold text-slate-900 mb-2">
              Pembuktian Matematika
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">
              Kita bisa memeriksa pecahan senilai dengan <strong>perkalian silang</strong>:
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 font-mono text-xs sm:text-sm text-slate-800 space-y-1.5 tabular-nums">
              <div className="flex justify-between">
                <span>
                  {fracA.numerator} × {fracB.denominator}
                </span>
                <span className="font-bold">= {crossLeft}</span>
              </div>
              <div className="flex justify-between">
                <span>
                  {fracB.numerator} × {fracA.denominator}
                </span>
                <span className="font-bold">= {crossRight}</span>
              </div>
              <div className="pt-1.5 border-t border-slate-200 font-sans text-xs font-semibold">
                {crossLeft === crossRight
                  ? `Karena ${crossLeft} = ${crossRight}, maka kedua pecahan senilai.`
                  : `Karena ${crossLeft} ≠ ${crossRight}, maka keduanya tidak senilai.`}
              </div>
            </div>

            {commonDivisorA > 1 && (
              <p className="text-xs text-slate-500 mt-3">
                Bentuk paling sederhana dari{' '}
                <span className="font-mono font-semibold text-slate-700">
                  {fracA.numerator}/{fracA.denominator}
                </span>{' '}
                adalah{' '}
                <span className="font-mono font-semibold text-slate-900">
                  {simplifiedA.numerator}/{simplifiedA.denominator}
                </span>{' '}
                (dibagi {commonDivisorA}).
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
