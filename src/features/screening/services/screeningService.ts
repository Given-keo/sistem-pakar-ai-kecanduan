/**
 * Pure screening orchestration: turns questions + answers + rules into an
 * evaluated session. No React, Expo, or SQLite dependencies.
 */

import type {
  AnswerOption,
  EvaluatedAnswer,
  ExpertRule,
  ScreeningBundle,
  ScreeningEvaluation,
} from '@/shared/types/domain';

import { calculateHypothesisResults, type CfEvidence } from './certaintyFactor';

export class IncompleteScreeningError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'IncompleteScreeningError';
  }
}

export class ScreeningConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ScreeningConfigurationError';
  }
}

export interface EvaluateScreeningInput extends ScreeningBundle {
  /** Keyed by question id, value is the selected answer option id. */
  answers: Readonly<Record<number, number>>;
}

export function evaluateScreening(input: EvaluateScreeningInput): ScreeningEvaluation {
  const { questions, answerOptions, rules, answers } = input;

  if (questions.length === 0) {
    throw new ScreeningConfigurationError('Tidak ada pertanyaan aktif di knowledge base.');
  }

  const optionById = new Map<number, AnswerOption>(
    answerOptions.map((option) => [option.id, option]),
  );

  const rulesByQuestionId = new Map<number, ExpertRule[]>();
  for (const rule of rules) {
    const current = rulesByQuestionId.get(rule.symptomId);
    if (current) {
      current.push(rule);
    } else {
      rulesByQuestionId.set(rule.symptomId, [rule]);
    }
  }

  const evidence: CfEvidence[] = [];
  const evaluatedAnswers: EvaluatedAnswer[] = [];
  const orderedQuestions = [...questions].sort(
    (first, second) => first.sortOrder - second.sortOrder,
  );

  for (const question of orderedQuestions) {
    const optionId = answers[question.id];

    if (optionId === undefined) {
      throw new IncompleteScreeningError(
        `Jawaban untuk pertanyaan ${question.code} belum diisi.`,
      );
    }

    const option = optionById.get(optionId);
    if (!option) {
      throw new ScreeningConfigurationError(
        `Pilihan jawaban untuk pertanyaan ${question.code} tidak ditemukan.`,
      );
    }

    const questionRules = rulesByQuestionId.get(question.id) ?? [];
    if (questionRules.length !== 1) {
      throw new ScreeningConfigurationError(
        `Pertanyaan ${question.code} harus memiliki tepat satu aturan CF untuk alur demo ini.`,
      );
    }

    const rule = questionRules[0];

    evidence.push({
      hypothesisCode: rule.hypothesisCode,
      expertCf: rule.cfExpert,
      userCf: option.cfUser,
    });

    evaluatedAnswers.push({
      questionId: question.id,
      questionCode: question.code,
      questionText: question.text,
      dimensionName: question.dimensionName,
      sortOrder: question.sortOrder,
      optionId: option.id,
      optionCode: option.code,
      optionLabel: option.label,
      cfUser: option.cfUser,
      cfExpert: rule.cfExpert,
      hypothesisCode: rule.hypothesisCode,
    });
  }

  const hypothesisResults = calculateHypothesisResults(evidence);
  const singleResult = hypothesisResults.length === 1 ? hypothesisResults[0] : null;

  return {
    answers: evaluatedAnswers,
    hypothesisResults,
    overallCf: singleResult?.cf ?? null,
    overallHypothesisCode: singleResult?.hypothesisCode ?? null,
  };
}
