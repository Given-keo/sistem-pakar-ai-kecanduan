/**
 * Pure screening orchestration for the sequential NB -> CF hybrid.
 * No React, Expo, or SQLite dependencies.
 *
 * 1. Answer options provide both cfUser (0–1) and a demo Likert score (1–5).
 * 2. Naive Bayes selects the hypothesis with the largest posterior.
 * 3. CF is computed only for evidence pointing at that hypothesis.
 * 4. The category is derived from the mean Likert score (AIDep-22 adaptation).
 *
 * See sistem-pakar-ai/HYBRID_INFERENCE.md.
 */

import type {
  AnswerOption,
  EvaluatedAnswer,
  ExpertRule,
  ScreeningEvaluation,
  ScreeningHypothesis,
  ScreeningQuestion,
} from '@/shared/types/domain';

import { calculateHypothesisResults, type CfEvidence } from './certaintyFactor';
import {
  calculateNaiveBayes,
  classifyLikertMean,
  getDominantResult,
  type NaiveBayesHypothesisResult,
} from './naiveBayes';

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

export interface EvaluateScreeningInput {
  questions: ScreeningQuestion[];
  answerOptions: AnswerOption[];
  rules: ExpertRule[];
  /** Optional KB priors/names; absent priors use the DEMO uniform prior. */
  hypotheses?: ScreeningHypothesis[];
  /** Keyed by question id, value is the selected answer option id. */
  answers: Readonly<Record<number, number>>;
}

export function evaluateScreening(input: EvaluateScreeningInput): ScreeningEvaluation {
  const { questions, answerOptions, rules, hypotheses = [], answers } = input;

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
  const uniqueHypothesisCodes = new Set<string>();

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
    uniqueHypothesisCodes.add(rule.hypothesisCode);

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
      likertScore: option.likertScore,
      cfExpert: rule.cfExpert,
      hypothesisCode: rule.hypothesisCode,
    });
  }

  // Step 1: Naive Bayes chooses the hypothesis.
  const priors = Object.fromEntries(
    hypotheses.map((hypothesis) => [hypothesis.code, hypothesis.prior ?? null]),
  );
  const names = Object.fromEntries(
    hypotheses.map((hypothesis) => [hypothesis.code, hypothesis.name]),
  );
  const naiveBayesResults: NaiveBayesHypothesisResult[] = calculateNaiveBayes(
    evidence,
    [...uniqueHypothesisCodes],
    priors,
    names,
  );

  const dominant = getDominantResult(naiveBayesResults);

  // Step 2: CF confirms confidence in the selected hypothesis only.
  const selectedCode = dominant?.hypothesisCode ?? null;
  const selectedEvidence = evidence.filter(
    (item) => item.hypothesisCode === selectedCode,
  );
  const cfResults = selectedCode === null ? [] : calculateHypothesisResults(selectedEvidence);
  const selectedCf = cfResults.find((result) => result.hypothesisCode === selectedCode)?.cf ?? null;

  // Step 3: Category from the mean Likert score (AIDep-22 adaptation, DEMO).
  const likertMean =
    evaluatedAnswers.reduce((total, answer) => total + answer.likertScore, 0) /
    evaluatedAnswers.length;

  return {
    answers: evaluatedAnswers,
    hypothesisResults: cfResults,
    naiveBayesResults,
    overallCf: selectedCf,
    overallHypothesisCode: selectedCode,
    nbHypothesisCode: selectedCode,
    nbPosterior: dominant?.posteriorProbability ?? null,
    likertMean,
    categoryResult: classifyLikertMean(likertMean),
  };
}
