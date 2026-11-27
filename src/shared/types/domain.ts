/**
 * Domain types shared by the screening engine, database layer, and UI.
 *
 * All scientific values in this application are DEMO/placeholder values until
 * the research team supplies the official instrument and expert weights.
 */

export interface ScreeningHypothesis {
  code: string;
  name: string;
  description: string;
}

export interface Dimension {
  code: string;
  name: string;
  description: string;
  sortOrder: number;
}

export interface ScreeningQuestion {
  id: number;
  code: string;
  text: string;
  dimensionCode: string;
  dimensionName: string;
  sortOrder: number;
  sourceReference: string | null;
  isDemo: boolean;
}

export interface AnswerOption {
  id: number;
  code: string;
  label: string;
  cfUser: number;
  sortOrder: number;
}

export interface ExpertRule {
  symptomId: number;
  hypothesisCode: string;
  cfExpert: number;
  sourceReference: string | null;
  isDemo: boolean;
}

export interface EvaluatedAnswer {
  questionId: number;
  questionCode: string;
  questionText: string;
  dimensionName: string;
  sortOrder: number;
  optionId: number;
  optionCode: string;
  optionLabel: string;
  cfUser: number;
  cfExpert: number;
  hypothesisCode: string;
}

export interface HypothesisCfResult {
  hypothesisCode: string;
  cf: number | null;
  evidenceCount: number;
}

export interface ScreeningEvaluation {
  answers: EvaluatedAnswer[];
  hypothesisResults: HypothesisCfResult[];
  /**
   * The overall value is only defined when the knowledge base has exactly one
   * hypothesis. Aggregating across hypotheses requires a decision from the
   * research team (see OPEN_QUESTIONS.md), so it is deliberately not guessed.
   */
  overallCf: number | null;
  overallHypothesisCode: string | null;
}

export interface ScreeningHistorySummary {
  id: number;
  createdAt: string;
  cfResult: number | null;
  categoryResult: string | null;
  hypothesisCode: string | null;
  knowledgeBaseVersion: string;
  isDemo: boolean;
}

export interface ScreeningHistoryAnswer {
  id: number;
  questionText: string;
  answerLabel: string;
  dimensionName: string;
  cfUser: number;
  cfExpert: number;
}

export interface ScreeningHistoryDetail extends ScreeningHistorySummary {
  answers: ScreeningHistoryAnswer[];
}

export interface ScreeningBundle {
  questions: ScreeningQuestion[];
  answerOptions: AnswerOption[];
  rules: ExpertRule[];
}

export interface SaveScreeningInput {
  evaluation: ScreeningEvaluation;
  knowledgeBaseVersion: string;
  isDemo: boolean;
  createdAt: string;
}
