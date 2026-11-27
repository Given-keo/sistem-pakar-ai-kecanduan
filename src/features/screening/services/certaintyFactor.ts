/**
 * Certainty Factor (CF) engine.
 *
 * This module is intentionally free of React, Expo, and database imports so the
 * formulas can be unit-tested in isolation.
 *
 * Formulas used (positive CF only, from the project source documents):
 *   CF[H,E] = CF[H] * CF[E]
 *   CFcombine(CF1, CF2) = CF1 + CF2 * (1 - CF1)
 *   percentage = CF * 100
 *
 * Negative CF values are rejected because the source specification only
 * defines the combination formula for positive evidence.
 */

import type { HypothesisCfResult } from '@/shared/types/domain';

export const CF_MIN = 0;
export const CF_MAX = 1;

export class CertaintyFactorValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CertaintyFactorValidationError';
  }
}

export interface CfEvidence {
  hypothesisCode: string;
  /** CF[H]: the expert weight for the evidence → hypothesis relation. */
  expertCf: number;
  /** CF[E]: the user's certainty for the selected answer. */
  userCf: number;
}

/**
 * Validates a single CF value. Values must be finite numbers in [0, 1].
 * Negative values get a dedicated message because the positive-only
 * combination formula must never be used for them.
 */
export function assertCfValue(value: number, label = 'CF'): void {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new CertaintyFactorValidationError(`${label} harus berupa angka yang valid.`);
  }
  if (value < CF_MIN) {
    throw new CertaintyFactorValidationError(
      `${label} tidak boleh negatif. Formula kombinasi pada aplikasi ini hanya untuk CF positif.`,
    );
  }
  if (value > CF_MAX) {
    throw new CertaintyFactorValidationError(`${label} harus berada pada rentang 0 sampai 1.`);
  }
}

/**
 * CF[H,E] = CF[H] * CF[E]
 */
export function calculateEvidenceCf(expertCf: number, userCf: number): number {
  assertCfValue(expertCf, 'CF pakar');
  assertCfValue(userCf, 'CF pengguna');
  return expertCf * userCf;
}

/**
 * CFcombine(CF1, CF2) = CF1 + CF2 * (1 - CF1)
 */
export function combineTwoPositiveCf(firstCf: number, secondCf: number): number {
  assertCfValue(firstCf, 'CF pertama');
  assertCfValue(secondCf, 'CF kedua');
  return firstCf + secondCf * (1 - firstCf);
}

/**
 * Combines two or more positive CF values in order.
 * An empty list is a programming/configuration error, not "0%".
 */
export function combinePositiveCf(values: readonly number[]): number {
  if (values.length === 0) {
    throw new CertaintyFactorValidationError('Tidak ada nilai CF yang dapat dikombinasikan.');
  }

  let combined = values[0];
  assertCfValue(combined, 'CF pertama');

  for (let index = 1; index < values.length; index += 1) {
    combined = combineTwoPositiveCf(combined, values[index]);
  }

  return combined;
}

/** Converts a CF value in [0, 1] to a percentage in [0, 100]. */
export function cfToPercentage(cf: number): number {
  assertCfValue(cf);
  return cf * 100;
}

/**
 * Groups evidence by hypothesis, calculates CF[H,E] per evidence item, then
 * combines only the evidence that belongs to the same hypothesis.
 * Evidence for different hypotheses is never mixed.
 */
export function calculateHypothesisResults(
  evidence: readonly CfEvidence[],
): HypothesisCfResult[] {
  const evidenceByHypothesis = new Map<string, number[]>();

  for (const item of evidence) {
    const hypothesisCode = item.hypothesisCode.trim();
    if (!hypothesisCode) {
      throw new CertaintyFactorValidationError('Kode hipotesis tidak boleh kosong.');
    }

    const evidenceCf = calculateEvidenceCf(item.expertCf, item.userCf);
    const current = evidenceByHypothesis.get(hypothesisCode);

    if (current) {
      current.push(evidenceCf);
    } else {
      evidenceByHypothesis.set(hypothesisCode, [evidenceCf]);
    }
  }

  return Array.from(evidenceByHypothesis.entries()).map(([hypothesisCode, values]) => ({
    hypothesisCode,
    cf: combinePositiveCf(values),
    evidenceCount: values.length,
  }));
}
