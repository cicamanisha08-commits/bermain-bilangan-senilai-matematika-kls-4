export type GameView =
  | 'HOME'
  | 'VISUAL_MATCH'
  | 'FILL_BLANK'
  | 'MEMORY_PAIRS'
  | 'SANDBOX';

export type Difficulty = 'MUDAH' | 'SEDANG' | 'TANTANGAN';

export type VisualShape = 'CIRCLE' | 'BAR';

export interface Fraction {
  numerator: number;
  denominator: number;
}

export interface VisualMatchQuestion {
  id: string;
  target: Fraction;
  targetDisplayType: 'VISUAL' | 'NUMBER';
  options: Fraction[];
  correctIndex: number;
  multiplierUsed: number;
  explanation: string;
}

export interface FillBlankQuestion {
  id: string;
  left: Fraction;
  right: Fraction;
  missingField: 'numerator' | 'denominator';
  expectedValue: number;
  operation: 'MULTIPLY' | 'DIVIDE';
  factor: number;
  explanation: string;
}

export interface MemoryCardItem {
  id: string;
  pairKey: string;
  fraction: Fraction;
  cardType: 'NUMBER' | 'VISUAL';
  visualShape: VisualShape;
  isFlipped: boolean;
  isMatched: boolean;
}

export interface ModeRecord {
  bestScore: number;
  bestStars: number;
  completedCount: number;
}

export interface PlayerProgress {
  visualMatch: ModeRecord;
  fillBlank: ModeRecord;
  memoryPairs: ModeRecord;
}

export interface RoundSummaryData {
  modeTitle: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  maxStreak: number;
  starsEarned: number;
  extraMetricLabel?: string;
  extraMetricValue?: string;
}
