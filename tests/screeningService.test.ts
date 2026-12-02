import { describe, expect, it } from 'vitest';

import {
  IncompleteScreeningError,
  evaluateScreening,
  type EvaluateScreeningInput,
} from '@/features/screening/services/screeningService';
import type { AnswerOption, ExpertRule, ScreeningQuestion } from '@/shared/types/domain';

const OPTIONS: AnswerOption[] = [
  { id: 1, code: 'NEVER', label: 'Tidak pernah', cfUser: 0, likertScore: 1, sortOrder: 1 },
  { id: 2, code: 'SOMETIMES', label: 'Kadang-kadang', cfUser: 0.5, likertScore: 3, sortOrder: 2 },
  { id: 3, code: 'ALWAYS', label: 'Hampir selalu', cfUser: 1, likertScore: 5, sortOrder: 3 },
];

function question(
  id: number,
  code: string,
  sortOrder: number,
  dimensionName = 'Dimensi Demo',
): ScreeningQuestion {
  return {
    id,
    code,
    text: `Pertanyaan ${code}`,
    dimensionCode: 'demo',
    dimensionName,
    sortOrder,
    sourceReference: 'DEMO',
    isDemo: true,
  };
}

function rule(symptomId: number, cfExpert: number, hypothesisCode = 'H1'): ExpertRule {
  return {
    symptomId,
    hypothesisCode,
    cfExpert,
    sourceReference: 'DEMO',
    isDemo: true,
  };
}

const BASE_INPUT: EvaluateScreeningInput = {
  questions: [question(1, 'Q1', 1), question(2, 'Q2', 2)],
  answerOptions: OPTIONS,
  rules: [rule(1, 0.5), rule(2, 0.4)],
  answers: { 1: 2, 2: 3 },
};

describe('evaluateScreening', () => {
  it('creates one evidence item per answered question', () => {
    const evaluation = evaluateScreening(BASE_INPUT);

    expect(evaluation.answers).toHaveLength(2);
    expect(evaluation.answers[0]).toMatchObject({
      questionId: 1,
      optionId: 2,
      cfUser: 0.5,
      cfExpert: 0.5,
      hypothesisCode: 'H1',
    });
    expect(evaluation.answers[1]).toMatchObject({
      questionId: 2,
      optionId: 3,
      cfUser: 1,
      cfExpert: 0.4,
    });
  });

  it('combines positive evidence with the CF formula', () => {
    const evaluation = evaluateScreening(BASE_INPUT);

    // Evidence 1: 0.5 * 0.5 = 0.25; evidence 2: 0.4 * 1 = 0.4
    // Combine: 0.25 + 0.4 * (1 - 0.25) = 0.55
    expect(evaluation.hypothesisResults).toHaveLength(1);
    expect(evaluation.hypothesisResults[0].cf).toBeCloseTo(0.55, 10);
    expect(evaluation.overallCf).toBeCloseTo(0.55, 10);
    expect(evaluation.overallHypothesisCode).toBe('H1');
  });

  it('returns 0% instead of null when all answers have CF 0', () => {
    const evaluation = evaluateScreening({
      ...BASE_INPUT,
      answers: { 1: 1, 2: 1 },
    });

    expect(evaluation.overallCf).toBe(0);
  });

  it('sorts questions by sortOrder regardless of input order', () => {
    const evaluation = evaluateScreening({
      ...BASE_INPUT,
      questions: [question(2, 'Q2', 2), question(1, 'Q1', 1)],
    });

    expect(evaluation.answers.map((answer) => answer.questionCode)).toEqual(['Q1', 'Q2']);
  });

  it('selects a hypothesis with NB then computes CF only for that hypothesis', () => {
    const evaluation = evaluateScreening({
      ...BASE_INPUT,
      rules: [rule(1, 0.5, 'H1'), rule(2, 0.4, 'H2')],
    });

    expect(evaluation.naiveBayesResults).toHaveLength(2);
    expect(evaluation.nbHypothesisCode).toBe('H1');
    expect(evaluation.overallHypothesisCode).toBe('H1');
    // H1 has the larger expert likelihood (0.5 > 0.4) and both are endorsed.
    expect(evaluation.nbPosterior).toBeCloseTo(0.5 / 0.9, 10);
    expect(evaluation.hypothesisResults).toHaveLength(1);
    expect(evaluation.hypothesisResults[0].hypothesisCode).toBe('H1');
    expect(evaluation.overallCf).toBeCloseTo(0.25, 10);
  });

  it('derives the category from the mean Likert score (AIDep-22 adaptation)', () => {
    const low = evaluateScreening({ ...BASE_INPUT, answers: { 1: 1, 2: 1 } });
    const high = evaluateScreening(BASE_INPUT);

    expect(low.likertMean).toBe(1);
    expect(low.categoryResult).toBe('Rendah');
    expect(high.likertMean).toBe(4);
    expect(high.categoryResult).toBe('Tinggi');
  });

  it('rejects an incomplete answer set', () => {
    expect(() =>
      evaluateScreening({
        ...BASE_INPUT,
        answers: { 1: 2 },
      }),
    ).toThrow(IncompleteScreeningError);
  });

  it('rejects unknown answer option ids', () => {
    expect(() =>
      evaluateScreening({
        ...BASE_INPUT,
        answers: { 1: 99, 2: 3 },
      }),
    ).toThrow(/tidak ditemukan/);
  });

  it('rejects a question without exactly one rule', () => {
    expect(() =>
      evaluateScreening({
        ...BASE_INPUT,
        rules: [rule(1, 0.5), rule(1, 0.3, 'H2'), rule(2, 0.4)],
      }),
    ).toThrow(/tepat satu aturan/);

    expect(() =>
      evaluateScreening({
        ...BASE_INPUT,
        rules: [rule(1, 0.5)],
      }),
    ).toThrow(/tepat satu aturan/);
  });

  it('rejects an empty question set', () => {
    expect(() =>
      evaluateScreening({
        ...BASE_INPUT,
        questions: [],
        rules: [],
        answers: {},
      }),
    ).toThrow(/Tidak ada pertanyaan/);
  });
});
