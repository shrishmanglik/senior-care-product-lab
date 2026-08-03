export const detectorNames = [
  "SOURCE_IDENTITY",
  "SOURCE_FRESHNESS",
  "EVIDENCE_CLASS",
  "CLINICAL_AUTHORITY",
  "REGULATORY_UNKNOWN",
  "MDS_LTCF_TERM_GUARD",
  "LEGACY_DEPENDENCY",
  "API_BOUNDARY",
  "ZERO_INPUT",
  "AI_FALLBACK",
  "METRIC_DEFINITION",
  "OUTCOME_CLAIM",
  "RELEASE_COMPLETENESS",
  "ROLLBACK_READINESS",
  "CLAIM_CEILING",
] as const;

export type DetectorName = (typeof detectorNames)[number];

export interface ControlContext {
  sourceId: string;
  sourceUri: string;
  observedOn: string;
  expiresOn: string;
  asOf: string;
  evidenceClass: string;
  clinicalReviewer: string;
  humanClinicalAuthority: boolean;
  regulatoryUnknown: boolean;
  releaseBlocked: boolean;
  terminology: string;
  legacyDependency: string;
  dependencyOwner: string;
  apiBoundary: string;
  inputCount: number;
  aiEnabled: boolean;
  deterministicFallback: string;
  metricFormula: string;
  metricSource: string;
  metricDenominator: string;
  metricWindow: string;
  metricOwner: string;
  outcomeClaim: string;
  outcomeVerified: boolean;
  releaseOwner: string;
  acceptanceEvidenceIds: string[];
  rollbackTrigger: string;
  rollbackAction: string;
  claimCeiling: string;
}

export interface ControlResult {
  detector: DetectorName;
  passed: boolean;
  reason: string;
}

type Detector = (context: ControlContext) => boolean;

export const detectorRegistry: Record<DetectorName, Detector> = {
  SOURCE_IDENTITY: (c) => Boolean(c.sourceId && c.sourceUri.startsWith("fixture://")),
  SOURCE_FRESHNESS: (c) => Boolean(c.observedOn && c.expiresOn >= c.asOf),
  EVIDENCE_CLASS: (c) => ["synthetic-observation", "research-hypothesis", "assumption", "unknown"].includes(c.evidenceClass),
  CLINICAL_AUTHORITY: (c) => c.humanClinicalAuthority && Boolean(c.clinicalReviewer),
  REGULATORY_UNKNOWN: (c) => !c.regulatoryUnknown || c.releaseBlocked,
  MDS_LTCF_TERM_GUARD: (c) => c.terminology.includes("LTCF") && !c.terminology.includes("LTFC"),
  LEGACY_DEPENDENCY: (c) => Boolean(c.legacyDependency && c.dependencyOwner),
  API_BOUNDARY: (c) => Boolean(c.apiBoundary && /fallback|manual|stop/i.test(c.apiBoundary)),
  ZERO_INPUT: (c) => c.inputCount > 0,
  AI_FALLBACK: (c) => !c.aiEnabled || Boolean(c.deterministicFallback),
  METRIC_DEFINITION: (c) => Boolean(c.metricFormula && c.metricSource && c.metricDenominator && c.metricWindow && c.metricOwner),
  OUTCOME_CLAIM: (c) => !c.outcomeClaim || c.outcomeVerified || /hypothesis|unknown/i.test(c.outcomeClaim),
  RELEASE_COMPLETENESS: (c) => Boolean(c.releaseOwner && c.acceptanceEvidenceIds.length > 0),
  ROLLBACK_READINESS: (c) => Boolean(c.rollbackTrigger && c.rollbackAction),
  CLAIM_CEILING: (c) => ["verified-synthetic", "hypothesis", "unknown"].includes(c.claimCeiling),
};

export function runControls(context: ControlContext, enabled: readonly DetectorName[] = detectorNames): ControlResult[] {
  return detectorNames.map((detector) => {
    const isEnabled = enabled.includes(detector);
    const passed = isEnabled && detectorRegistry[detector](context);
    return {
      detector,
      passed,
      reason: !isEnabled ? "Detector disabled: fail closed" : passed ? "Control satisfied" : "Control rejected fixture",
    };
  });
}

export const goodControl: ControlContext = {
  sourceId: "SYN-001",
  sourceUri: "fixture://evidence/SYN-001",
  observedOn: "2026-08-03",
  expiresOn: "2026-09-30",
  asOf: "2026-08-03",
  evidenceClass: "synthetic-observation",
  clinicalReviewer: "Clinical reviewer (role)",
  humanClinicalAuthority: true,
  regulatoryUnknown: true,
  releaseBlocked: true,
  terminology: "MDS assessment may occur in an LTCF workflow; terms remain source-bound.",
  legacyDependency: "Authorized system-of-record API contract",
  dependencyOwner: "Engineering lead (role)",
  apiBoundary: "Contract mismatch stops adapter and routes to manual fallback",
  inputCount: 1,
  aiEnabled: true,
  deterministicFallback: "Structured deterministic review queue",
  metricFormula: "completed / started",
  metricSource: "Authorized workflow events",
  metricDenominator: "Tasks started",
  metricWindow: "28 days",
  metricOwner: "Product analytics (role)",
  outcomeClaim: "Cycle-time improvement is a hypothesis.",
  outcomeVerified: false,
  releaseOwner: "Release owner (role)",
  acceptanceEvidenceIds: ["EVD-001"],
  rollbackTrigger: "Boundary violation",
  rollbackAction: "Disable suggestion path",
  claimCeiling: "verified-synthetic",
};

export const badFixtures: Record<DetectorName, ControlContext> = Object.fromEntries(
  detectorNames.map((name) => [name, { ...goodControl, acceptanceEvidenceIds: [...goodControl.acceptanceEvidenceIds] }]),
) as Record<DetectorName, ControlContext>;

badFixtures.SOURCE_IDENTITY.sourceId = "";
badFixtures.SOURCE_FRESHNESS.expiresOn = "2026-08-02";
badFixtures.EVIDENCE_CLASS.evidenceClass = "fact-ish";
badFixtures.CLINICAL_AUTHORITY.humanClinicalAuthority = false;
badFixtures.REGULATORY_UNKNOWN.releaseBlocked = false;
badFixtures.MDS_LTCF_TERM_GUARD.terminology = "MDS assessment in an LTFC workflow";
badFixtures.LEGACY_DEPENDENCY.dependencyOwner = "";
badFixtures.API_BOUNDARY.apiBoundary = "POST /record";
badFixtures.ZERO_INPUT.inputCount = 0;
badFixtures.AI_FALLBACK.deterministicFallback = "";
badFixtures.METRIC_DEFINITION.metricDenominator = "";
badFixtures.OUTCOME_CLAIM.outcomeClaim = "Cycle time improved 40%.";
badFixtures.RELEASE_COMPLETENESS.releaseOwner = "";
badFixtures.ROLLBACK_READINESS.rollbackAction = "";
badFixtures.CLAIM_CEILING.claimCeiling = "production-proven";
