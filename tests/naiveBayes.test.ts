import { describe, expect, it } from 'vitest';

import {
  calculateNaiveBayes,
  classifyLikertMean,
  estimateLikelihood,
  getDominantResult,
} from '@/features/screening/services/naiveBayes';

describe('naiveBayes', () => {
  it('uses the expert CF as the DEMO likelihood estimate', () => {
    expect(estimateLikelihood(0.7)).toBeCloseTo(0.7, 10);
    expect(estimateLikelihood(-1)).toBe(0);
    expect(estimateLikelihood(2)).toBe(1);
  });

  it('normalises posteriors to one with a uniform prior', () => {
    const results = calculateNaiveBayes(
      [
        { hypothesisCode: 'H1', expertCf: 0.5, userCf: 0.5 },
        { hypothesisCode: 'H2', expertCf: 0.4, userCf: 1 },
      ],
      ['H1', 'H2'],
    );

    expect(results).toHaveLength(2);
    expect(results[0].priorProbability).toBeCloseTo(0.5, 10);
    expect(results[0].posteriorProbability).toBeCloseTo(0.5 / 0.9, 10);
    expect(results[1].posteriorProbability).toBeCloseTo(0.4 / 0.9, 10);
    expect(
      results.reduce((total, result) => total + result.posteriorProbability, 0),
    ).toBeCloseTo(1, 10);
  });

  it('uses knowledge base priors and names when supplied', () => {
    const results = calculateNaiveBayes(
      [
        { hypothesisCode: 'H1', expertCf: 0.5, userCf: 1 },
        { hypothesisCode: 'H2', expertCf: 0.4, userCf: 1 },
      ],
      ['H1', 'H2'],
      { H1: 0.8, H2: 0.2 },
      { H1: 'Hipotesis satu', H2: 'Hipotesis dua' },
    );

    expect(results[0].priorProbability).toBeCloseTo(0.8, 10);
    expect(results[0].hypothesisName).toBe('Hipotesis satu');
    expect(results[0].posteriorProbability).toBeCloseTo(
      (0.8 * 0.5) / (0.8 * 0.5 + 0.2 * 0.4),
      10,
    );
  });

  it('falls back to uniform priors for invalid knowledge base priors', () => {
    const results = calculateNaiveBayes(
      [{ hypothesisCode: 'H1', expertCf: 0.5, userCf: 1 }],
      ['H1'],
      { H1: 2 },
    );

    expect(results[0].priorProbability).toBeCloseTo(1, 10);
  });

  it('excludes absent answers (cfUser = 0) from the likelihood product', () => {
    const results = calculateNaiveBayes(
      [
        { hypothesisCode: 'H1', expertCf: 0.5, userCf: 0 },
        { hypothesisCode: 'H1', expertCf: 0.8, userCf: 1 },
      ],
      ['H1'],
    );

    expect(results[0].evidenceCount).toBe(1);
    expect(results[0].likelihoodProduct).toBeCloseTo(0.8, 10);
    expect(results[0].posteriorProbability).toBe(1);
  });

  it('returns a uniform posterior when every likelihood is zero', () => {
    const results = calculateNaiveBayes(
      [
        { hypothesisCode: 'H1', expertCf: 0, userCf: 1 },
        { hypothesisCode: 'H2', expertCf: 0, userCf: 1 },
      ],
      ['H1', 'H2'],
    );

    expect(results[0].posteriorProbability).toBeCloseTo(0.5, 10);
    expect(results[1].posteriorProbability).toBeCloseTo(0.5, 10);
  });

  it('returns no results without hypotheses and no dominant result without candidates', () => {
    expect(calculateNaiveBayes([], [])).toEqual([]);
    expect(getDominantResult([])).toBeNull();
  });

  it('picks the largest posterior as the dominant hypothesis', () => {
    const results = calculateNaiveBayes(
      [
        { hypothesisCode: 'H1', expertCf: 0.2, userCf: 1 },
        { hypothesisCode: 'H2', expertCf: 0.9, userCf: 1 },
      ],
      ['H1', 'H2'],
    );

    expect(getDominantResult(results)?.hypothesisCode).toBe('H2');
  });

  it('maps mean Likert scores with AIDep-22 thresholds', () => {
    expect(classifyLikertMean(1)).toBe('Rendah');
    expect(classifyLikertMean(2.49)).toBe('Rendah');
    expect(classifyLikertMean(2.5)).toBe('Sedang');
    expect(classifyLikertMean(3.49)).toBe('Sedang');
    expect(classifyLikertMean(3.5)).toBe('Tinggi');
    expect(classifyLikertMean(5)).toBe('Tinggi');
    expect(classifyLikertMean(Number.NaN)).toBeNull();
  });
});
