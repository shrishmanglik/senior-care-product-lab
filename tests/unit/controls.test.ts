import { describe, expect, it } from "vitest";
import { detectorNames, mutateControlFixture, runControls, type DetectorName } from "@/domain/controls";
import { governedControlContext } from "@/domain/fixtures";

describe("paired negative and good controls over the displayed fixture graph", () => {
  it.each(detectorNames)("%s rejects its bad graph mutation and accepts the clean graph", (detector) => {
    const bad = runControls(mutateControlFixture(governedControlContext, detector)).find((result) => result.detector === detector);
    const good = runControls(governedControlContext).find((result) => result.detector === detector);
    expect(bad?.passed).toBe(false);
    expect(good?.passed).toBe(true);
  });
});

describe("detector mutation controls", () => {
  it.each(detectorNames)("kills disabled %s while a clean control passes in the same run", (detector) => {
    const enabled = detectorNames.filter((name): name is DetectorName => name !== detector);
    const mutated = runControls(governedControlContext, enabled).find((result) => result.detector === detector);
    const clean = runControls(governedControlContext).find((result) => result.detector === detector);
    expect(mutated).toMatchObject({ passed: false, reason: "Detector disabled: fail closed" });
    expect(clean?.passed).toBe(true);
  });
});

it("detects the deliberate LTFC negative-control seed", () => {
  const bad = mutateControlFixture(governedControlContext, "MDS_LTCF_TERM_GUARD");
  const result = runControls(bad).find((item) => item.detector === "MDS_LTCF_TERM_GUARD");
  expect(result?.passed).toBe(false);
  expect(detectorNames).not.toContain("MDS_LTFC_TERM_GUARD");
});
