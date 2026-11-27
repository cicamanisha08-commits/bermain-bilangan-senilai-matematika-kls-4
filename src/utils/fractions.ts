import {
  Difficulty,
  FillBlankQuestion,
  Fraction,
  MemoryCardItem,
  VisualMatchQuestion,
  VisualShape,
} from '../types/game';

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function simplifyFraction(f: Fraction): Fraction {
  const divisor = gcd(f.numerator, f.denominator);
  return {
    numerator: f.numerator / divisor,
    denominator: f.denominator / divisor,
  };
}

export function areEquivalent(a: Fraction, b: Fraction): boolean {
  return a.numerator * b.denominator === b.numerator * a.denominator;
}

export function compareFractions(a: Fraction, b: Fraction): number {
  const left = a.numerator * b.denominator;
  const right = b.numerator * a.denominator;
  if (left === right) return 0;
  return left > right ? 1 : -1;
}

export function formatFractionText(f: Fraction): string {
  return `${f.numerator}/${f.denominator}`;
}

export function fractionToIndonesianWords(f: Fraction): string {
  return `${f.numerator} per ${f.denominator}`;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

const BASE_FRACTIONS_BY_DIFFICULTY: Record<Difficulty, Fraction[]> = {
  MUDAH: [
    { numerator: 1, denominator: 2 },
    { numerator: 1, denominator: 3 },
    { numerator: 2, denominator: 3 },
    { numerator: 1, denominator: 4 },
    { numerator: 3, denominator: 4 },
  ],
  SEDANG: [
    { numerator: 1, denominator: 2 },
    { numerator: 1, denominator: 3 },
    { numerator: 2, denominator: 3 },
    { numerator: 1, denominator: 4 },
    { numerator: 3, denominator: 4 },
    { numerator: 1, denominator: 5 },
    { numerator: 2, denominator: 5 },
    { numerator: 3, denominator: 5 },
  ],
  TANTANGAN: [
    { numerator: 2, denominator: 3 },
    { numerator: 3, denominator: 4 },
    { numerator: 2, denominator: 5 },
    { numerator: 3, denominator: 5 },
    { numerator: 4, denominator: 5 },
    { numerator: 1, denominator: 6 },
    { numerator: 5, denominator: 6 },
    { numerator: 3, denominator: 7 },
    { numerator: 3, denominator: 8 },
  ],
};

export function generateVisualMatchQuestions(
  difficulty: Difficulty,
  count = 8
): VisualMatchQuestion[] {
  const pool = BASE_FRACTIONS_BY_DIFFICULTY[difficulty];
  const multipliers =
    difficulty === 'MUDAH'
      ? [2, 3]
      : difficulty === 'SEDANG'
        ? [2, 3, 4]
        : [2, 3, 4, 5];

  const questions: VisualMatchQuestion[] = [];

  for (let i = 0; i < count; i++) {
    const base = pool[i % pool.length];
    const mult = pickRandom(multipliers);

    const scaled: Fraction = {
      numerator: base.numerator * mult,
      denominator: base.denominator * mult,
    };

    // Alternate direction: sometimes target is simplified & answer is scaled, sometimes reverse
    const targetIsBase = i % 2 === 0 || difficulty === 'MUDAH';
    const target = targetIsBase ? base : scaled;
    const correctOption = targetIsBase ? scaled : base;

    const distractors: Fraction[] = [];
    const candidateDistractors: Fraction[] = [
      // Same numerator, wrong denominator
      {
        numerator: correctOption.numerator,
        denominator: Math.max(2, correctOption.denominator + 1),
      },
      {
        numerator: correctOption.numerator,
        denominator: Math.max(2, correctOption.denominator - 1),
      },
      // Off-by-one numerator
      {
        numerator: Math.min(
          correctOption.denominator - 1,
          correctOption.numerator + 1
        ),
        denominator: correctOption.denominator,
      },
      {
        numerator: Math.max(1, correctOption.numerator - 1),
        denominator: correctOption.denominator,
      },
      // Common student error: adding same number instead of multiplying
      {
        numerator: base.numerator + 1,
        denominator: base.denominator + 1,
      },
      {
        numerator: base.numerator + 2,
        denominator: base.denominator + 2,
      },
      // Different multiplier on numerator vs denominator
      {
        numerator: base.numerator * mult,
        denominator: base.denominator * (mult + 1),
      },
    ];

    for (const cand of shuffleArray(candidateDistractors)) {
      if (distractors.length >= 3) break;
      if (
        cand.numerator >= 1 &&
        cand.denominator >= 2 &&
        cand.numerator < cand.denominator &&
        !areEquivalent(cand, target) &&
        !distractors.some(
          (d) =>
            d.numerator === cand.numerator && d.denominator === cand.denominator
        )
      ) {
        distractors.push(cand);
      }
    }

    // Safety fill if fewer than 3 distractors
    let fallbackDen = 3;
    while (distractors.length < 3) {
      const cand = { numerator: 1, denominator: fallbackDen++ };
      if (
        !areEquivalent(cand, target) &&
        !distractors.some(
          (d) =>
            d.numerator === cand.numerator && d.denominator === cand.denominator
        )
      ) {
        distractors.push(cand);
      }
    }

    const rawOptions = [correctOption, ...distractors];
    const shuffledOptions = shuffleArray(rawOptions);
    const correctIndex = shuffledOptions.findIndex(
      (opt) =>
        opt.numerator === correctOption.numerator &&
        opt.denominator === correctOption.denominator
    );

    const explanation = targetIsBase
      ? `${target.numerator}/${target.denominator} senilai dengan ${correctOption.numerator}/${correctOption.denominator} karena pembilang dan penyebut dikali ${mult}.`
      : `${target.numerator}/${target.denominator} senilai dengan ${correctOption.numerator}/${correctOption.denominator} karena pembilang dan penyebut dibagi ${mult}.`;

    questions.push({
      id: `vm-${i}-${Date.now()}`,
      target,
      targetDisplayType: i % 3 === 2 ? 'NUMBER' : 'VISUAL',
      options: shuffledOptions,
      correctIndex,
      multiplierUsed: mult,
      explanation,
    });
  }

  return shuffleArray(questions);
}

export function generateFillBlankQuestions(
  difficulty: Difficulty,
  count = 8
): FillBlankQuestion[] {
  const pool = BASE_FRACTIONS_BY_DIFFICULTY[difficulty];
  const factors =
    difficulty === 'MUDAH'
      ? [2, 3]
      : difficulty === 'SEDANG'
        ? [2, 3, 4]
        : [2, 3, 4, 5, 6];

  const questions: FillBlankQuestion[] = [];

  for (let i = 0; i < count; i++) {
    const base = pool[i % pool.length];
    const factor = pickRandom(factors);
    const scaled: Fraction = {
      numerator: base.numerator * factor,
      denominator: base.denominator * factor,
    };

    const isMultiply =
      difficulty === 'MUDAH' ? true : i % 2 === 0;
    const left = isMultiply ? base : scaled;
    const right = isMultiply ? scaled : base;
    const missingField: 'numerator' | 'denominator' =
      i % 2 === 0 ? 'numerator' : 'denominator';

    const expectedValue =
      missingField === 'numerator' ? right.numerator : right.denominator;

    const opWord = isMultiply ? 'dikali' : 'dibagi';
    const explanation = `${left.numerator}/${left.denominator} = ${right.numerator}/${right.denominator} karena pembilang dan penyebut sama-sama ${opWord} ${factor}.`;

    questions.push({
      id: `fb-${i}-${Date.now()}`,
      left,
      right,
      missingField,
      expectedValue,
      operation: isMultiply ? 'MULTIPLY' : 'DIVIDE',
      factor,
      explanation,
    });
  }

  return shuffleArray(questions);
}

const MEMORY_FAMILIES: { base: Fraction; pairs: [Fraction, Fraction][] }[] = [
  {
    base: { numerator: 1, denominator: 2 },
    pairs: [
      [
        { numerator: 1, denominator: 2 },
        { numerator: 2, denominator: 4 },
      ],
      [
        { numerator: 1, denominator: 2 },
        { numerator: 3, denominator: 6 },
      ],
      [
        { numerator: 2, denominator: 4 },
        { numerator: 4, denominator: 8 },
      ],
    ],
  },
  {
    base: { numerator: 1, denominator: 3 },
    pairs: [
      [
        { numerator: 1, denominator: 3 },
        { numerator: 2, denominator: 6 },
      ],
      [
        { numerator: 1, denominator: 3 },
        { numerator: 3, denominator: 9 },
      ],
    ],
  },
  {
    base: { numerator: 2, denominator: 3 },
    pairs: [
      [
        { numerator: 2, denominator: 3 },
        { numerator: 4, denominator: 6 },
      ],
      [
        { numerator: 2, denominator: 3 },
        { numerator: 6, denominator: 9 },
      ],
    ],
  },
  {
    base: { numerator: 1, denominator: 4 },
    pairs: [
      [
        { numerator: 1, denominator: 4 },
        { numerator: 2, denominator: 8 },
      ],
      [
        { numerator: 1, denominator: 4 },
        { numerator: 3, denominator: 12 },
      ],
    ],
  },
  {
    base: { numerator: 3, denominator: 4 },
    pairs: [
      [
        { numerator: 3, denominator: 4 },
        { numerator: 6, denominator: 8 },
      ],
      [
        { numerator: 3, denominator: 4 },
        { numerator: 9, denominator: 12 },
      ],
    ],
  },
  {
    base: { numerator: 2, denominator: 5 },
    pairs: [
      [
        { numerator: 2, denominator: 5 },
        { numerator: 4, denominator: 10 },
      ],
    ],
  },
  {
    base: { numerator: 1, denominator: 5 },
    pairs: [
      [
        { numerator: 1, denominator: 5 },
        { numerator: 2, denominator: 10 },
      ],
    ],
  },
  {
    base: { numerator: 3, denominator: 5 },
    pairs: [
      [
        { numerator: 3, denominator: 5 },
        { numerator: 6, denominator: 10 },
      ],
    ],
  },
];

export function generateMemoryDeck(difficulty: Difficulty): MemoryCardItem[] {
  const chosenFamilies = shuffleArray(MEMORY_FAMILIES).slice(0, 6);
  const cards: MemoryCardItem[] = [];

  chosenFamilies.forEach((fam, idx) => {
    const pairIndex =
      difficulty === 'MUDAH' ? 0 : Math.floor(Math.random() * fam.pairs.length);
    const [first, second] = fam.pairs[pairIndex];
    const pairKey = `${fam.base.numerator}/${fam.base.denominator}`;
    const shape: VisualShape = idx % 2 === 0 ? 'CIRCLE' : 'BAR';

    cards.push({
      id: `card-${idx}-a-${Date.now()}`,
      pairKey,
      fraction: first,
      cardType: difficulty === 'TANTANGAN' ? 'NUMBER' : 'VISUAL',
      visualShape: shape,
      isFlipped: false,
      isMatched: false,
    });

    cards.push({
      id: `card-${idx}-b-${Date.now()}`,
      pairKey,
      fraction: second,
      cardType: 'NUMBER',
      visualShape: shape,
      isFlipped: false,
      isMatched: false,
    });
  });

  return shuffleArray(cards);
}
