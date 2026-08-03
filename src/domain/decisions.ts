import type { EvaluationCase, ModernizationOption } from "./types";

const riskValue = { low: 1, medium: 3, high: 5 } as const;
const reversibilityValue = { low: 1, medium: 3, high: 5 } as const;

export function scoreModernizationOption(option: ModernizationOption): number {
  const weighted =
    (6 - riskValue[option.risk]) * 0.2 +
    reversibilityValue[option.reversibility] * 0.2 +
    option.learningValue * 0.25 +
    (6 - option.effort) * 0.15 +
    (6 - option.dependency) * 0.1 +
    option.evidenceStrength * 0.1;
  return Math.round((weighted / 5) * 100);
}

export function evaluateCase(item: EvaluationCase) {
  return { ...item, passed: item.expectedOutput === item.actualOutput };
}
