import { describe, expect, it } from "vitest";
import { detectorNames, goodControl, runControls } from "@/domain/controls";
import { evidenceRecords, evaluationCases, metricDefinitions, releaseDecision, releaseReceipt, rollbackCheckpoints, stakeholderDecisions } from "@/domain/fixtures";

describe("synthetic product-management chain", () => {
  it("runs all 15 named controls without silent omissions", () => {
    const results = runControls(goodControl);
    expect(results).toHaveLength(15);
    expect(results.map((result) => result.detector)).toEqual(detectorNames);
    expect(results.every((result) => result.passed)).toBe(true);
  });

  it("keeps evidence, evaluation, review, metrics, release, and rollback inspectable", () => {
    expect(evidenceRecords).toHaveLength(3);
    expect(evaluationCases).toHaveLength(4);
    expect(stakeholderDecisions).toHaveLength(7);
    expect(metricDefinitions).toHaveLength(8);
    expect(rollbackCheckpoints).toHaveLength(3);
    expect(releaseDecision.status).toBe("hold");
  });

  it("emits a bounded synthetic receipt", () => {
    expect(releaseReceipt.detectorCount).toBe(detectorNames.length);
    expect(releaseReceipt.generatedFrom).toBe("deterministic-synthetic-fixture");
    expect(releaseReceipt.contentHash).toMatch(/^sha256:[a-f0-9]{64}$/);
  });
});
