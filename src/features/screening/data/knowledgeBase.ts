/**
 * DEMO knowledge base — NOT the official AIAS-21 instrument and NOT expert
 * weights. Every question text, answer scale, and CF value below is synthetic
 * placeholder data used only to exercise the application and its CF engine.
 *
 * Replace this file (or load a versioned, reviewed dataset) when the research
 * team supplies the official items, dimension mapping, scale, and expert CF
 * values. See sistem-pakar-ai/OPEN_QUESTIONS.md.
 */

import type { Dimension, ScreeningHypothesis } from '@/shared/types/domain';

export const KNOWLEDGE_BASE_VERSION = 'DEMO-1.1.0';

export const DEMO_ANSWER_SCALE_REFERENCE =
  'DEMO — skala frekuensi sintetis, bukan AIAS-21 resmi';

export const DEMO_HYPOTHESIS: ScreeningHypothesis = {
  code: 'AI_USE_RISK_DEMO',
  name: 'Kecenderungan penggunaan AI yang bermasalah (DEMO)',
  description:
    'Hipotesis tunggal untuk data demo. Definisi hipotesis resmi dan agregasi antar-dimensi harus ditetapkan oleh peneliti/pakar.',
};

export interface DemoAnswerOptionSeed {
  code: string;
  label: string;
  cfUser: number;
  /** DEMO mapping: cfUser 0/0.25/0.5/0.75/1 -> Likert 1/2/3/4/5. */
  likertScore: number;
  sortOrder: number;
  sourceReference: string;
}

export type DemoDimensionSeed = Dimension;

export interface DemoQuestionSeed {
  code: string;
  text: string;
  dimensionCode: string;
  sortOrder: number;
  sourceReference: string;
  /** DEMO expert weight; not a validated expert judgement. */
  demoExpertCf: number;
}

export interface DemoRuleSeed {
  symptomCode: string;
  hypothesisCode: string;
  cfExpert: number;
  sourceReference: string;
  isDemo: true;
}

/**
 * Frequency scale is a DEMO scale. The source documents explicitly state that
 * an automatic frequency scale must not be treated as the official AIAS-21
 * response format.
 */
export const DEMO_ANSWER_OPTIONS: readonly DemoAnswerOptionSeed[] = [
  {
    code: 'NEVER',
    label: 'Tidak pernah',
    cfUser: 0,
    likertScore: 1,
    sortOrder: 1,
    sourceReference: DEMO_ANSWER_SCALE_REFERENCE,
  },
  {
    code: 'RARELY',
    label: 'Jarang',
    cfUser: 0.25,
    likertScore: 2,
    sortOrder: 2,
    sourceReference: DEMO_ANSWER_SCALE_REFERENCE,
  },
  {
    code: 'SOMETIMES',
    label: 'Kadang-kadang',
    cfUser: 0.5,
    likertScore: 3,
    sortOrder: 3,
    sourceReference: DEMO_ANSWER_SCALE_REFERENCE,
  },
  {
    code: 'OFTEN',
    label: 'Sering',
    cfUser: 0.75,
    likertScore: 4,
    sortOrder: 4,
    sourceReference: DEMO_ANSWER_SCALE_REFERENCE,
  },
  {
    code: 'ALMOST_ALWAYS',
    label: 'Hampir selalu',
    cfUser: 1,
    likertScore: 5,
    sortOrder: 5,
    sourceReference: DEMO_ANSWER_SCALE_REFERENCE,
  },
] as const;

export const DEMO_DIMENSIONS: readonly DemoDimensionSeed[] = [
  {
    code: 'compulsive_use',
    name: 'Penggunaan Kompulsif',
    description: 'Kesulitan mengendalikan atau berhenti menggunakan AI.',
    sortOrder: 1,
  },
  {
    code: 'craving',
    name: 'Keinginan Berulang',
    description: 'Dorongan kuat untuk menggunakan AI.',
    sortOrder: 2,
  },
  {
    code: 'tolerance',
    name: 'Toleransi',
    description: 'Kebutuhan meningkatkan intensitas penggunaan AI.',
    sortOrder: 3,
  },
  {
    code: 'withdrawal',
    name: 'Gejala Putus',
    description: 'Ketidaknyamanan saat akses ke AI dibatasi.',
    sortOrder: 4,
  },
  {
    code: 'preoccupation',
    name: 'Preokupasi',
    description: 'Pikiran tentang AI yang sulit dialihkan.',
    sortOrder: 5,
  },
  {
    code: 'continued_use_despite_harm',
    name: 'Tetap Menggunakan meski Ada Dampak',
    description: 'Penggunaan AI berlanjut meskipun menimbulkan dampak negatif.',
    sortOrder: 6,
  },
  {
    code: 'functional_impairment',
    name: 'Gangguan Fungsi',
    description: 'Dampak penggunaan AI pada tugas, kewajiban, atau aktivitas lain.',
    sortOrder: 7,
  },
] as const;

/**
 * 21 synthetic items, three per dimension. These are NOT AIAS-21 items.
 */
export const DEMO_QUESTIONS: readonly DemoQuestionSeed[] = [
  {
    code: 'DEMO-CU-01',
    text: 'Saya merasa sulit berhenti menggunakan AI meskipun sudah berniat untuk berhenti.',
    dimensionCode: 'compulsive_use',
    sortOrder: 1,
    sourceReference: 'DEMO — butir sintetis, bukan AIAS-21 resmi',
    demoExpertCf: 0.7,
  },
  {
    code: 'DEMO-CU-02',
    text: 'Saya menggunakan AI lebih lama dari yang saya rencanakan.',
    dimensionCode: 'compulsive_use',
    sortOrder: 2,
    sourceReference: 'DEMO — butir sintetis, bukan AIAS-21 resmi',
    demoExpertCf: 0.65,
  },
  {
    code: 'DEMO-CU-03',
    text: 'Saya tetap membuka AI meskipun sedang melakukan hal lain yang penting.',
    dimensionCode: 'compulsive_use',
    sortOrder: 3,
    sourceReference: 'DEMO — butir sintetis, bukan AIAS-21 resmi',
    demoExpertCf: 0.6,
  },
  {
    code: 'DEMO-CR-01',
    text: 'Saya merasa ingin segera membuka AI saat sedang tidak menggunakannya.',
    dimensionCode: 'craving',
    sortOrder: 4,
    sourceReference: 'DEMO — butir sintetis, bukan AIAS-21 resmi',
    demoExpertCf: 0.65,
  },
  {
    code: 'DEMO-CR-02',
    text: 'Saya merasa gelisah jika tidak dapat mengakses AI dalam waktu lama.',
    dimensionCode: 'craving',
    sortOrder: 5,
    sourceReference: 'DEMO — butir sintetis, bukan AIAS-21 resmi',
    demoExpertCf: 0.7,
  },
  {
    code: 'DEMO-CR-03',
    text: 'Pikiran tentang AI muncul berulang sebelum saya menggunakannya.',
    dimensionCode: 'craving',
    sortOrder: 6,
    sourceReference: 'DEMO — butir sintetis, bukan AIAS-21 resmi',
    demoExpertCf: 0.6,
  },
  {
    code: 'DEMO-TO-01',
    text: 'Saya membutuhkan waktu penggunaan AI yang lebih lama untuk merasa puas.',
    dimensionCode: 'tolerance',
    sortOrder: 7,
    sourceReference: 'DEMO — butir sintetis, bukan AIAS-21 resmi',
    demoExpertCf: 0.6,
  },
  {
    code: 'DEMO-TO-02',
    text: 'Penggunaan AI yang dulu cukup menyenangkan kini terasa kurang memuaskan.',
    dimensionCode: 'tolerance',
    sortOrder: 8,
    sourceReference: 'DEMO — butir sintetis, bukan AIAS-21 resmi',
    demoExpertCf: 0.55,
  },
  {
    code: 'DEMO-TO-03',
    text: 'Saya cenderung meningkatkan intensitas penggunaan AI dari waktu ke waktu.',
    dimensionCode: 'tolerance',
    sortOrder: 9,
    sourceReference: 'DEMO — butir sintetis, bukan AIAS-21 resmi',
    demoExpertCf: 0.65,
  },
  {
    code: 'DEMO-WD-01',
    text: 'Saya merasa tidak nyaman atau mudah tersinggung saat tidak bisa menggunakan AI.',
    dimensionCode: 'withdrawal',
    sortOrder: 10,
    sourceReference: 'DEMO — butir sintetis, bukan AIAS-21 resmi',
    demoExpertCf: 0.7,
  },
  {
    code: 'DEMO-WD-02',
    text: 'Saya sulit berkonsentrasi ketika akses ke AI dibatasi.',
    dimensionCode: 'withdrawal',
    sortOrder: 11,
    sourceReference: 'DEMO — butir sintetis, bukan AIAS-21 resmi',
    demoExpertCf: 0.65,
  },
  {
    code: 'DEMO-WD-03',
    text: 'Saya mencari cara lain untuk tetap bisa menggunakan AI saat akses normal terganggu.',
    dimensionCode: 'withdrawal',
    sortOrder: 12,
    sourceReference: 'DEMO — butir sintetis, bukan AIAS-21 resmi',
    demoExpertCf: 0.6,
  },
  {
    code: 'DEMO-PR-01',
    text: 'Saya sering memikirkan penggunaan AI bahkan saat tidak menggunakannya.',
    dimensionCode: 'preoccupation',
    sortOrder: 13,
    sourceReference: 'DEMO — butir sintetis, bukan AIAS-21 resmi',
    demoExpertCf: 0.6,
  },
  {
    code: 'DEMO-PR-02',
    text: 'Saya sulit mengalihkan perhatian dari AI ke kegiatan lain.',
    dimensionCode: 'preoccupation',
    sortOrder: 14,
    sourceReference: 'DEMO — butir sintetis, bukan AIAS-21 resmi',
    demoExpertCf: 0.55,
  },
  {
    code: 'DEMO-PR-03',
    text: 'AI menjadi salah satu hal pertama yang saya pikirkan saat bangun.',
    dimensionCode: 'preoccupation',
    sortOrder: 15,
    sourceReference: 'DEMO — butir sintetis, bukan AIAS-21 resmi',
    demoExpertCf: 0.65,
  },
  {
    code: 'DEMO-CH-01',
    text: 'Saya tetap menggunakan AI meskipun menyadari dampak buruknya bagi aktivitas saya.',
    dimensionCode: 'continued_use_despite_harm',
    sortOrder: 16,
    sourceReference: 'DEMO — butir sintetis, bukan AIAS-21 resmi',
    demoExpertCf: 0.75,
  },
  {
    code: 'DEMO-CH-02',
    text: 'Saya tetap menggunakan AI meskipun hal itu mengurangi waktu tidur saya.',
    dimensionCode: 'continued_use_despite_harm',
    sortOrder: 17,
    sourceReference: 'DEMO — butir sintetis, bukan AIAS-21 resmi',
    demoExpertCf: 0.7,
  },
  {
    code: 'DEMO-CH-03',
    text: 'Saya tetap menggunakan AI meskipun hal itu memengaruhi hubungan atau pekerjaan saya.',
    dimensionCode: 'continued_use_despite_harm',
    sortOrder: 18,
    sourceReference: 'DEMO — butir sintetis, bukan AIAS-21 resmi',
    demoExpertCf: 0.7,
  },
  {
    code: 'DEMO-FI-01',
    text: 'Penggunaan AI mengganggu penyelesaian tugas atau pekerjaan penting.',
    dimensionCode: 'functional_impairment',
    sortOrder: 19,
    sourceReference: 'DEMO — butir sintetis, bukan AIAS-21 resmi',
    demoExpertCf: 0.75,
  },
  {
    code: 'DEMO-FI-02',
    text: 'Penggunaan AI mengurangi waktu untuk kegiatan produktif lainnya.',
    dimensionCode: 'functional_impairment',
    sortOrder: 20,
    sourceReference: 'DEMO — butir sintetis, bukan AIAS-21 resmi',
    demoExpertCf: 0.7,
  },
  {
    code: 'DEMO-FI-03',
    text: 'Penggunaan AI membuat saya melewatkan kewajiban atau janji.',
    dimensionCode: 'functional_impairment',
    sortOrder: 21,
    sourceReference: 'DEMO — butir sintetis, bukan AIAS-21 resmi',
    demoExpertCf: 0.75,
  },
] as const;

/**
 * Each demo question maps to exactly one rule under the single demo
 * hypothesis. The UI and screening service enforce this one-to-one assumption
 * until domain experts define the real rule set.
 */
export const DEMO_RULES: readonly DemoRuleSeed[] = DEMO_QUESTIONS.map((question) => ({
  symptomCode: question.code,
  hypothesisCode: DEMO_HYPOTHESIS.code,
  cfExpert: question.demoExpertCf,
  sourceReference: 'DEMO — bobot sintetis, bukan CF pakar',
  isDemo: true as const,
}));

export const QUESTION_PROMPT =
  'Seberapa sering hal berikut menggambarkan pengalaman Anda?';

export const DEMO_DATA_NOTICE =
  'Aplikasi ini memakai knowledge base DEMO: 21 butir sintetis, skala frekuensi demo, dan bobot CF sintetis. Data ini bukan AIAS-21 resmi dan bukan hasil penilaian pakar.';
