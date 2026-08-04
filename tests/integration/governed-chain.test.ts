import { describe, expect, it } from "vitest";
import { detectorNames, runControls } from "@/domain/controls";
import { evidenceRecords, evaluationCases, governedControlContext, governedFixtureGraph, metricDefinitions, releaseDecision, releaseReceipt, rollbackCheckpoints, stakeholderDecisions } from "@/domain/fixtures";
import { createGovernedReceipt } from "@/domain/receipt";

describe("synthetic product-management chain", () => {
  it("runs all 15 named controls against the displayed graph without silent omissions", () => {
    const results = runControls(governedControlContext);
    expect(results).toHaveLength(detectorNames.length);
    expect(results.map((result) => result.detector)).toEqual(detectorNames);
    expect(results.every((result) => result.passed)).toBe(true);
    const prematureRelease = structuredClone(governedControlContext);
    prematureRelease.releaseDecision.status = "released";
    expect(runControls(prematureRelease).find((result) => result.detector === "RELEASE_COMPLETENESS")?.passed).toBe(false);
  });

  it("keeps evidence, evaluation, review, metrics, release, and rollback inspectable", () => {
    expect(evidenceRecords).toHaveLength(3);
    expect(evaluationCases).toHaveLength(4);
    expect(stakeholderDecisions).toHaveLength(7);
    expect(metricDefinitions).toHaveLength(8);
    expect(rollbackCheckpoints).toHaveLength(3);
    expect(releaseDecision).toMatchObject({ status: "hold", incidentPath: expect.any(String), learningDecision: expect.any(String) });
    expect(releaseDecision.acceptanceEvidenceIds.length).toBeGreaterThan(0);
  });

  it("hashes actual governed content, changes on mutation, and restores identically", () => {
    const baseline = createGovernedReceipt(governedFixtureGraph, governedControlContext);
    const mutatedGraph = structuredClone(governedFixtureGraph);
    const mutatedContext = structuredClone(governedControlContext);
    mutatedGraph.evidenceRecords[0].statement = "Changed governed statement";
    mutatedContext.evidenceRecords[0].statement = "Changed governed statement";
    const changed = createGovernedReceipt(mutatedGraph, mutatedContext);
    const restored = createGovernedReceipt(governedFixtureGraph, governedControlContext);

    expect(changed.hash).not.toBe(baseline.hash);
    expect(restored).toEqual(baseline);
    expect(releaseReceipt.detectorCount).toBe(detectorNames.length);
    expect(releaseReceipt.contentHash).toBe(`sha256:${baseline.hash}`);
  });
});
