import { describe, expect, it } from 'vitest';

import {
  CertaintyFactorValidationError,
  calculateEvidenceCf,
  calculateHypothesisResults,
  cfToPercentage,
  combinePositiveCf,
  combineTwoPositiveCf,
} from '@/features/screening/services/certaintyFactor';

describe('calculateEvidenceCf / CF[H,E] = CF[H] * CF[E]', () => {
  it('multiplies expert and user certainty', () => {
    expect(calculateEvidenceCf(0.7, 1)).toBeCloseTo(0.7, 10);
    expect(calculateEvidenceCf(0.65, 0.5)).toBeCloseTo(0.325, 10);
    expect(calculateEvidenceCf(0.75, 0.25)).toBeCloseTo(0.1875, 10);
  });

  it('returns 0 when either CF is 0', () => {
    expect(calculateEvidenceCf(0.9, 0)).toBe(0);
    expect(calculateEvidenceCf(0, 0.9)).toBe(0);
  });

  it('rejects negative CF values', () => {
    expect(() => calculateEvidenceCf(-0.1, 0.5)).toThrow(CertaintyFactorValidationError);
    expect(() => calculateEvidenceCf(0.5, -0.1)).toThrow(/tidak boleh negatif/);
  });

  it('rejects CF values above 1 and non-finite values', () => {
    expect(() => calculateEvidenceCf(1.1, 0.5)).toThrow(/0 sampai 1/);
    expect(() => calculateEvidenceCf(0.5, Number.NaN)).toThrow(/angka yang valid/);
    expect(() => calculateEvidenceCf(Number.POSITIVE_INFINITY, 0.5)).toThrow(
      /angka yang valid/,
    );
  });
});

describe('combineTwoPositiveCf / CF1 + CF2 * (1 - CF1)', () => {
  it('combines two positive CF values', () => {
    // 0.4 + 0.5 * (1 - 0.4) = 0.7
    expect(combineTwoPositiveCf(0.4, 0.5)).toBeCloseTo(0.7, 10);
  });

  it('increases certainty but never exceeds 1', () => {
    const combined = combineTwoPositiveCf(0.8, 0.8);
    expect(combined).toBeCloseTo(0.96, 10);
    expect(combined).toBeLessThanOrEqual(1);
  });

  it('keeps the existing value when the second CF is 0', () => {
    expect(combineTwoPositiveCf(0.42, 0)).toBeCloseTo(0.42, 10);
  });

  it('is symmetric for two positive values', () => {
    expect(combineTwoPositiveCf(0.3, 0.6)).toBeCloseTo(
      combineTwoPositiveCf(0.6, 0.3),
      10,
    );
  });

  it('rejects negative values instead of using the positive-only formula', () => {
    expect(() => combineTwoPositiveCf(-0.2, 0.5)).toThrow(/hanya untuk CF positif/);
    expect(() => combineTwoPositiveCf(0.5, -0.2)).toThrow(/hanya untuk CF positif/);
  });
});

describe('combinePositiveCf', () => {
  it('combines evidence sequentially in any order', () => {
    const left = combinePositiveCf([0.3, 0.5, 0.2]);
    const right = combinePositiveCf([0.2, 0.3, 0.5]);
    expect(left).toBeCloseTo(0.72, 10);
    expect(right).toBeCloseTo(left, 10);
  });

  it('throws for an empty list instead of returning 0', () => {
    expect(() => combinePositiveCf([])).toThrow(/Tidak ada nilai CF/);
  });
});

describe('cfToPercentage', () => {
  it('multiplies CF by 100', () => {
    expect(cfToPercentage(0.735)).toBeCloseTo(73.5, 10);
    expect(cfToPercentage(0)).toBe(0);
    expect(cfToPercentage(1)).toBe(100);
  });

  it('rejects out-of-range values', () => {
    expect(() => cfToPercentage(-0.01)).toThrow(CertaintyFactorValidationError);
    expect(() => cfToPercentage(1.01)).toThrow(CertaintyFactorValidationError);
  });
});

describe('calculateHypothesisResults', () => {
  it('groups evidence by hypothesis and never mixes hypotheses', () => {
    const results = calculateHypothesisResults([
      { hypothesisCode: 'H1', expertCf: 0.5, userCf: 1 },
      { hypothesisCode: 'H2', expertCf: 0.9, userCf: 1 },
      { hypothesisCode: 'H1', expertCf: 0.4, userCf: 0.5 },
    ]);

    const h1 = results.find((result) => result.hypothesisCode === 'H1');
    const h2 = results.find((result) => result.hypothesisCode === 'H2');

    expect(h1).toBeDefined();
    expect(h2).toBeDefined();
    expect(h1?.evidenceCount).toBe(2);
    expect(h2?.evidenceCount).toBe(1);

    // 0.5 combined with (0.4 * 0.5 = 0.2)
    expect(h1?.cf).toBeCloseTo(0.6, 10);
    expect(h2?.cf).toBeCloseTo(0.9, 10);
  });

  it('rejects empty hypothesis codes', () => {
    expect(() =>
      calculateHypothesisResults([{ hypothesisCode: ' ', expertCf: 0.5, userCf: 0.5 }]),
    ).toThrow(/Kode hipotesis/);
  });
});
