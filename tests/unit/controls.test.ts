import { describe, expect, it } from "vitest";
import { badFixtures, detectorNames, goodControl, runControls, type DetectorName } from "@/domain/controls";

describe("paired negative and good controls", () => {
  it.each(detectorNames)("%s rejects its bad fixture and accepts the clean fixture", (detector) => {
    const bad = runControls(badFixtures[detector]).find((result) => result.detector === detector);
    const good = runControls(goodControl).find((result) => result.detector === detector);
    expect(bad?.passed).toBe(false);
    expect(good?.passed).toBe(true);
  });
});

describe("detector mutation controls", () => {
  it.each(detectorNames)("kills disabled %s while a clean control passes in the same run", (detector) => {
    const enabled = detectorNames.filter((name): name is DetectorName => name !== detector);
    const mutated = runControls(goodControl, enabled).find((result) => result.detector === detector);
    const clean = runControls(goodControl).find((result) => result.detector === detector);
    expect(mutated).toMatchObject({ passed: false, reason: "Detector disabled: fail closed" });
    expect(clean?.passed).toBe(true);
  });
});

it("detects the deliberate LTFC negative-control seed", () => {
  const result = runControls(badFixtures.MDS_LTCF_TERM_GUARD).find((item) => item.detector === "MDS_LTCF_TERM_GUARD");
  expect(result?.passed).toBe(false);
  expect(detectorNames).not.toContain("MDS_LTFC_TERM_GUARD");
});
