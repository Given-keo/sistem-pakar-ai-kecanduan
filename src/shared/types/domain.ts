/**
 * Domain types shared by the screening engine, database layer, and UI.
 *
 * All scientific values in this application are DEMO/placeholder values until
 * the research team supplies the official instrument, expert weights and
 * labelled training data. See sistem-pakar-ai/HYBRID_INFERENCE.md.
 */

export type RiskCategory = 'Rendah' | 'Sedang' | 'Tinggi';

export interface ScreeningHypothesis {
  code: string;
  name: string;
  description: string;
  /** NULL/undefined means the documented DEMO uniform prior is used. */
  prior?: number | null;
  isDemo?: boolean;
}

export type KnowledgeBaseSource = 'bundled' | 'supabase' | 'unknown';

export interface InstrumentMetadata {
  version: string;
  instrumentName: string;
  categorySource: string;
  publishedAt: string | null;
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
  /** Demo mapping of the five-point frequency scale to Likert 1–5. */
  likertScore: number;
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
  likertScore: number;
  cfExpert: number;
  hypothesisCode: string;
}

export interface HypothesisCfResult {
  hypothesisCode: string;
  cf: number | null;
  evidenceCount: number;
}

export interface NaiveBayesHypothesisResult {
  hypothesisCode: string;
  hypothesisName: string;
  priorProbability: number;
  likelihoodProduct: number;
  posteriorProbability: number;
  percentage: number;
  evidenceCount: number;
}

/**
 * Result of the sequential NB -> CF hybrid.
 * NB selects the hypothesis; CF measures confidence in that hypothesis only.
 * The two numbers are never summed into a single score.
 */
export interface ScreeningEvaluation {
  answers: EvaluatedAnswer[];
  hypothesisResults: HypothesisCfResult[];
  naiveBayesResults: NaiveBayesHypothesisResult[];
  overallCf: number | null;
  overallHypothesisCode: string | null;
  nbHypothesisCode: string | null;
  nbPosterior: number | null;
  likertMean: number | null;
  categoryResult: RiskCategory | null;
}

export interface ScreeningHistorySummary {
  id: number;
  createdAt: string;
  cfResult: number | null;
  categoryResult: string | null;
  hypothesisCode: string | null;
  nbHypothesisCode: string | null;
  nbPosterior: number | null;
  likertMean: number | null;
  knowledgeBaseVersion: string;
  isDemo: boolean;
}

export interface ScreeningHistoryAnswer {
  id: number;
  questionText: string;
  answerLabel: string;
  dimensionName: string;
  cfUser: number;
  likertScore: number;
  cfExpert: number;
  hypothesisCode: string;
}

export interface ScreeningHistoryDetail extends ScreeningHistorySummary {
  answers: ScreeningHistoryAnswer[];
}

export interface ScreeningBundle {
  questions: ScreeningQuestion[];
  answerOptions: AnswerOption[];
  rules: ExpertRule[];
  hypotheses: ScreeningHypothesis[];
  /** Version actually cached on the device, not a hard-coded constant. */
  knowledgeBaseVersion: string;
  knowledgeBaseSource: KnowledgeBaseSource;
  instrumentMetadata: InstrumentMetadata | null;
  /** True when any cached KB row is labelled DEMO. */
  isDemo: boolean;
}

export interface SaveScreeningInput {
  evaluation: ScreeningEvaluation;
  knowledgeBaseVersion: string;
  isDemo: boolean;
  createdAt: string;
}
