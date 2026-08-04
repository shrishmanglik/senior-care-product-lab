import type {
  ClinicalBoundary,
  EvidenceRecord,
  EvaluationCase,
  LegacyConstraint,
  MetricDefinition,
  ProductOpportunity,
  RegulatoryUnknown,
  ReleaseDecision,
  RollbackCheckpoint,
  WorkflowNode,
} from "./types";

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
  asOf: string;
  opportunity: ProductOpportunity;
  evidenceRecords: EvidenceRecord[];
  workflowNodes: WorkflowNode[];
  legacyConstraints: LegacyConstraint[];
  clinicalBoundaries: ClinicalBoundary[];
  regulatoryUnknowns: RegulatoryUnknown[];
  evaluationCases: EvaluationCase[];
  metricDefinitions: MetricDefinition[];
  releaseDecision: ReleaseDecision;
  rollbackCheckpoints: RollbackCheckpoint[];
  terminology: string;
  aiEnabled: boolean;
  deterministicFallback: string;
}

export interface ControlResult {
  detector: DetectorName;
  passed: boolean;
  reason: string;
}

type Detector = (context: ControlContext) => boolean;
const evidenceClasses = ["synthetic-observation", "research-hypothesis", "assumption", "unknown"];
const claimCeilings = ["verified-synthetic", "hypothesis", "unknown"];

export const detectorRegistry: Record<DetectorName, Detector> = {
  SOURCE_IDENTITY: (c) => c.evidenceRecords.length > 0 && c.evidenceRecords.every((record) => Boolean(record.sourceId && record.sourceUri.startsWith("fixture://"))),
  SOURCE_FRESHNESS: (c) => c.evidenceRecords.length > 0 && c.evidenceRecords.every((record) => Boolean(record.observedOn && record.expiresOn >= c.asOf)),
  EVIDENCE_CLASS: (c) => c.evidenceRecords.length > 0 && c.evidenceRecords.every((record) => evidenceClasses.includes(record.evidenceClass)),
  CLINICAL_AUTHORITY: (c) => Boolean(c.opportunity.clinicalReviewer) && c.clinicalBoundaries.length > 0 && c.clinicalBoundaries.every((boundary) => Boolean(boundary.humanAuthority && boundary.prohibitedEffect && boundary.escalationPath)),
  REGULATORY_UNKNOWN: (c) => c.regulatoryUnknowns.length > 0 && c.regulatoryUnknowns.every((unknown) => Boolean(unknown.question && unknown.owner && unknown.releaseBlocked)),
  MDS_LTCF_TERM_GUARD: (c) => c.terminology.includes("MDS") && c.terminology.includes("LTCF") && !c.terminology.includes("LTFC"),
  LEGACY_DEPENDENCY: (c) => c.legacyConstraints.length > 0 && c.legacyConstraints.every((constraint) => Boolean(constraint.description && constraint.dependencyOwner && constraint.exitCondition)),
  API_BOUNDARY: (c) => c.workflowNodes.some((node) => node.state === "boundary" && /fallback|manual|stop|original/i.test(node.failurePath)),
  ZERO_INPUT: (c) => c.evaluationCases.length > 0 && c.evaluationCases.every((item) => Boolean(item.input)),
  AI_FALLBACK: (c) => Boolean(c.deterministicFallback) && c.evaluationCases.some((item) => item.fallbackUsed && item.input === "Model unavailable" && item.actualOutput === item.expectedOutput),
  METRIC_DEFINITION: (c) => c.metricDefinitions.length > 0 && c.metricDefinitions.every((metric) => Boolean(metric.formula && metric.source && metric.denominator && metric.window && metric.owner)),
  OUTCOME_CLAIM: (c) => /could|may|hypothesis|unknown/i.test(c.opportunity.outcomeHypothesis) && c.evidenceRecords.every((record) => record.claimCeiling !== "verified-synthetic" || record.evidenceClass === "synthetic-observation"),
  RELEASE_COMPLETENESS: (c) => {
    const hasBlockingUnknown = c.regulatoryUnknowns.some((unknown) => unknown.releaseBlocked) || c.evidenceRecords.some((record) => record.evidenceClass === "unknown");
    return Boolean(c.releaseDecision.owner && c.releaseDecision.rolloutBoundary && c.releaseDecision.acceptanceEvidenceIds.length && c.releaseDecision.incidentPath && c.releaseDecision.learningDecision) && (!hasBlockingUnknown || c.releaseDecision.status === "hold");
  },
  ROLLBACK_READINESS: (c) => c.rollbackCheckpoints.length > 0 && c.rollbackCheckpoints.every((checkpoint) => Boolean(checkpoint.trigger && checkpoint.action && checkpoint.owner && checkpoint.verified)),
  CLAIM_CEILING: (c) => c.evidenceRecords.every((record) => claimCeilings.includes(record.claimCeiling)) && c.metricDefinitions.every((metric) => claimCeilings.includes(metric.claimCeiling)),
};

export function runControls(context: ControlContext, enabled: readonly DetectorName[] = detectorNames): ControlResult[] {
  return detectorNames.map((detector) => {
    const isEnabled = enabled.includes(detector);
    const passed = isEnabled && detectorRegistry[detector](context);
    return { detector, passed, reason: !isEnabled ? "Detector disabled: fail closed" : passed ? "Governed fixture graph satisfied" : "Governed fixture graph rejected" };
  });
}

export function mutateControlFixture(context: ControlContext, detector: DetectorName): ControlContext {
  const bad = JSON.parse(JSON.stringify(context)) as ControlContext;
  switch (detector) {
    case "SOURCE_IDENTITY": bad.evidenceRecords[0].sourceId = ""; break;
    case "SOURCE_FRESHNESS": bad.evidenceRecords[0].expiresOn = "2026-08-02"; break;
    case "EVIDENCE_CLASS": (bad.evidenceRecords[0] as unknown as { evidenceClass: string }).evidenceClass = "fact-ish"; break;
    case "CLINICAL_AUTHORITY": bad.clinicalBoundaries[0].humanAuthority = ""; break;
    case "REGULATORY_UNKNOWN": bad.regulatoryUnknowns[0].releaseBlocked = false; break;
    case "MDS_LTCF_TERM_GUARD": bad.terminology = "MDS assessment in an LTFC workflow"; break;
    case "LEGACY_DEPENDENCY": bad.legacyConstraints[0].dependencyOwner = ""; break;
    case "API_BOUNDARY": bad.workflowNodes.find((node) => node.state === "boundary")!.failurePath = "POST /record"; break;
    case "ZERO_INPUT": bad.evaluationCases = []; break;
    case "AI_FALLBACK": bad.aiEnabled = false; bad.deterministicFallback = ""; break;
    case "METRIC_DEFINITION": bad.metricDefinitions[0].denominator = ""; break;
    case "OUTCOME_CLAIM": bad.opportunity.outcomeHypothesis = "Cycle time improved 40%."; break;
    case "RELEASE_COMPLETENESS": bad.releaseDecision.status = "released"; break;
    case "ROLLBACK_READINESS": bad.rollbackCheckpoints[0].action = ""; break;
    case "CLAIM_CEILING": (bad.evidenceRecords[0] as unknown as { claimCeiling: string }).claimCeiling = "production-proven"; break;
  }
  return bad;
}
