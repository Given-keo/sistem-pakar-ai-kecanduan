/**
 * Naive Bayes classifier for the DEMO hybrid (NB -> CF).
 *
 * P(H|E) = P(H) * product(P(Ei|H)) / sum_k[P(Hk) * product(P(Ei|Hk))]
 *
 * Until labelled training data exists, priors are uniform unless the knowledge
 * base supplies one, and the likelihood of an endorsed symptom is estimated by
 * the expert CF of its rule. Absent
 * answers (cfUser = 0) are excluded from the likelihood product as a documented
 * demo simplification. See sistem-pakar-ai/HYBRID_INFERENCE.md.
 *
 * This module is pure: no React, Expo, or database dependencies.
 */

import type {
  NaiveBayesHypothesisResult,
  RiskCategory,
} from '@/shared/types/domain';
import { CF_MAX, CF_MIN } from './certaintyFactor';

export type { NaiveBayesHypothesisResult } from '@/shared/types/domain';

interface CfEvidenceLike {
  hypothesisCode: string;
  expertCf: number;
  userCf: number;
}

const HYPOTHESIS_NAMES: Readonly<Record<string, string>> = {
  AI_USE_RISK_DEMO: 'Kecenderungan penggunaan AI bermasalah (DEMO)',
};

/** Clamp a value to the inclusive [0, 1] probability range. */
function clampProbability(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.max(CF_MIN, Math.min(CF_MAX, value));
}

/**
 * Estimate P(Ei|H) from the expert rule. This is a DEMO placeholder, not a
 * probability learned from labelled data.
 */
export function estimateLikelihood(cfExpert: number): number {
  return clampProbability(cfExpert);
}

/** Uniform prior P(H) = 1 / number of hypotheses. */
export function calculatePriorProbability(hypothesisCount: number): number {
  if (!Number.isFinite(hypothesisCount) || hypothesisCount <= 0) {
    return 0;
  }
  return 1 / hypothesisCount;
}

/**
 * Classify the mean of a five-point Likert scale using the AIDep-22 thresholds.
 * Applied here to 21 DEMO items, so callers must label the result as an
 * adaptation (not an official AIDep-22 score).
 */
export function classifyLikertMean(likertMean: number): RiskCategory | null {
  if (!Number.isFinite(likertMean) || likertMean < 1 || likertMean > 5) {
    return null;
  }
  if (likertMean < 2.5) {
    return 'Rendah';
  }
  if (likertMean < 3.5) {
    return 'Sedang';
  }
  return 'Tinggi';
}

/**
 * Compute Naive Bayes posteriors for every hypothesis.
 * Returns an empty array when no hypothesis is supplied.
 */
export function calculateNaiveBayes(
  evidence: readonly CfEvidenceLike[],
  hypothesisCodes: readonly string[],
  /** Optional priors from the knowledge base; invalid values fall back to uniform. */
  priors?: Readonly<Record<string, number | null | undefined>>,
  /** Optional display names from the knowledge base. */
  names?: Readonly<Record<string, string>>,
): NaiveBayesHypothesisResult[] {
  const codes = [...new Set(hypothesisCodes.filter((code) => code.trim().length > 0))];
  if (codes.length === 0) {
    return [];
  }

  const uniformPrior = calculatePriorProbability(codes.length);
  const rawPriors = codes.map((code) => {
    const value = priors?.[code];
    return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1
      ? value
      : uniformPrior;
  });
  const priorSum = rawPriors.reduce((total, value) => total + value, 0);
  const normalizedPriors =
    priorSum > 0 ? rawPriors.map((value) => value / priorSum) : codes.map(() => uniformPrior);

  const likelihoods = codes.map((code) => {
    const endorsed = evidence.filter(
      (item) => item.hypothesisCode === code && item.userCf > CF_MIN,
    );
    const product = endorsed.reduce(
      (current, item) => current * estimateLikelihood(item.expertCf),
      1,
    );
    return { code, evidenceCount: endorsed.length, product };
  });

  const denominator = likelihoods.reduce(
    (total, item, index) => total + normalizedPriors[index] * item.product,
    0,
  );

  return likelihoods.map((item, index) => {
    const normalizedPrior = normalizedPriors[index];
    // If every likelihood product is zero, keep the (normalised) prior instead
    // of returning 0/0. This is a demo safety rule, not a claim.
    const posterior =
      denominator > 0 ? (normalizedPrior * item.product) / denominator : normalizedPrior;

    return {
      hypothesisCode: item.code,
      hypothesisName: names?.[item.code] ?? getHypothesisName(item.code),
      priorProbability: normalizedPrior,
      likelihoodProduct: item.product,
      posteriorProbability: clampProbability(posterior),
      percentage: clampProbability(posterior) * 100,
      evidenceCount: item.evidenceCount,
    };
  });
}

/** Return the hypothesis with the largest posterior. */
export function getDominantResult(
  results: readonly NaiveBayesHypothesisResult[],
): NaiveBayesHypothesisResult | null {
  if (results.length === 0) {
    return null;
  }
  return results.reduce((best, current) =>
    current.posteriorProbability > best.posteriorProbability ? current : best,
  );
}

export function getHypothesisName(hypothesisCode: string): string {
  return HYPOTHESIS_NAMES[hypothesisCode] ?? hypothesisCode;
}
