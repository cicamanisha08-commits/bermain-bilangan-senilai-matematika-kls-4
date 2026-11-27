import React from 'react';
import { fractionToIndonesianWords } from '../utils/fractions';

interface FractionDisplayProps {
  numerator: number | string;
  denominator: number | string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  highlightMissing?: 'numerator' | 'denominator' | null;
  className?: string;
}

const SIZE_CLASSES = {
  sm: {
    text: 'text-base font-semibold leading-tight',
    bar: 'w-6 border-t-2',
  },
  md: {
    text: 'text-2xl font-bold leading-tight',
    bar: 'w-9 border-t-2',
  },
  lg: {
    text: 'text-3xl sm:text-4xl font-bold leading-tight',
    bar: 'w-12 border-t-[3px]',
  },
  xl: {
    text: 'text-4xl sm:text-5xl font-bold leading-tight',
    bar: 'w-16 border-t-[3px]',
  },
};

export const FractionDisplay: React.FC<FractionDisplayProps> = ({
  numerator,
  denominator,
  size = 'md',
  highlightMissing = null,
  className = '',
}) => {
  const styles = SIZE_CLASSES[size];
  const label =
    typeof numerator === 'number' && typeof denominator === 'number'
      ? fractionToIndonesianWords({ numerator, denominator })
      : `Pecahan ${numerator} per ${denominator}`;

  return (
    <span
      className={`inline-flex flex-col items-center justify-center font-mono tabular-nums select-none ${className}`}
      aria-label={label}
    >
      <span
        className={`${styles.text} px-1.5 rounded-md transition-colors ${
          highlightMissing === 'numerator'
            ? 'bg-sky-50 text-sky-700 ring-2 ring-sky-500 min-w-[2.2rem] text-center'
            : ''
        }`}
      >
        {numerator}
      </span>
      <span
        className={`${styles.bar} border-current my-1 opacity-85 rounded-full`}
        aria-hidden="true"
      />
      <span
        className={`${styles.text} px-1.5 rounded-md transition-colors ${
          highlightMissing === 'denominator'
            ? 'bg-sky-50 text-sky-700 ring-2 ring-sky-500 min-w-[2.2rem] text-center'
            : ''
        }`}
      >
        {denominator}
      </span>
    </span>
  );
};
