import { describe, expect, it } from 'vitest';

import {
  DEMO_ANSWER_OPTIONS,
  DEMO_DIMENSIONS,
  DEMO_QUESTIONS,
  DEMO_RULES,
  KNOWLEDGE_BASE_VERSION,
} from '@/features/screening/data/knowledgeBase';

describe('DEMO knowledge base integrity', () => {
  it('is explicitly labelled as a demo version', () => {
    expect(KNOWLEDGE_BASE_VERSION).toMatch(/^DEMO-/);
  });

  it('has 21 synthetic questions across 7 dimensions, 3 per dimension', () => {
    expect(DEMO_QUESTIONS).toHaveLength(21);
    expect(DEMO_DIMENSIONS).toHaveLength(7);

    for (const dimension of DEMO_DIMENSIONS) {
      const count = DEMO_QUESTIONS.filter(
        (question) => question.dimensionCode === dimension.code,
      ).length;
      expect(count, `Jumlah butir untuk ${dimension.code}`).toBe(3);
    }
  });

  it('uses unique question and dimension codes', () => {
    const questionCodes = DEMO_QUESTIONS.map((question) => question.code);
    const dimensionCodes = DEMO_DIMENSIONS.map((dimension) => dimension.code);

    expect(new Set(questionCodes).size).toBe(questionCodes.length);
    expect(new Set(dimensionCodes).size).toBe(dimensionCodes.length);
  });

  it('maps every question to an existing dimension', () => {
    const dimensionCodes = new Set(DEMO_DIMENSIONS.map((dimension) => dimension.code));

    for (const question of DEMO_QUESTIONS) {
      expect(dimensionCodes.has(question.dimensionCode)).toBe(true);
    }
  });

  it('has exactly one rule per question with a CF in [0, 1]', () => {
    expect(DEMO_RULES).toHaveLength(DEMO_QUESTIONS.length);

    for (const question of DEMO_QUESTIONS) {
      const rules = DEMO_RULES.filter((rule) => rule.symptomCode === question.code);
      expect(rules).toHaveLength(1);
      expect(rules[0].cfExpert).toBe(question.demoExpertCf);
      expect(rules[0].cfExpert).toBeGreaterThanOrEqual(0);
      expect(rules[0].cfExpert).toBeLessThanOrEqual(1);
    }
  });

  it('uses positive answer CF values in ascending order', () => {
    expect(DEMO_ANSWER_OPTIONS.length).toBeGreaterThanOrEqual(2);

    let previousCf = -1;
    for (const option of DEMO_ANSWER_OPTIONS) {
      expect(option.cfUser).toBeGreaterThanOrEqual(0);
      expect(option.cfUser).toBeLessThanOrEqual(1);
      expect(option.cfUser).toBeGreaterThanOrEqual(previousCf);
      previousCf = option.cfUser;
    }
  });

  it('marks every answer scale option, question, and rule as demo content', () => {
    for (const option of DEMO_ANSWER_OPTIONS) {
      expect(option.sourceReference).toContain('DEMO');
    }
    for (const question of DEMO_QUESTIONS) {
      expect(question.sourceReference).toContain('DEMO');
    }
    for (const rule of DEMO_RULES) {
      expect(rule.sourceReference).toContain('DEMO');
      expect(rule.isDemo).toBe(true);
    }
  });
});
