import type {
  ClinicalBoundary,
  EvidenceRecord,
  EvaluationCase,
  LegacyConstraint,
  MetricDefinition,
  ModernizationOption,
  ProductOpportunity,
  RegulatoryUnknown,
  ReleaseDecision,
  ReleaseReceipt,
  RollbackCheckpoint,
  StakeholderDecision,
  WorkflowNode,
} from "./types";
import { detectorNames, type ControlContext } from "./controls";
import deterministicProof from "../../public/proof/deterministic-run.json";

export const opportunity: ProductOpportunity = {
  id: "OPP-001",
  title: "Reduce duplicate documentation handoffs",
  affectedUser: "Synthetic long-term care documentation coordinator",
  outcomeHypothesis: "A structured intake could reduce re-entry while preserving clinical review.",
  productOwner: "Product lead (role)",
  clinicalReviewer: "Clinical reviewer (role)",
  regulatoryReviewer: "Regulatory reviewer (role)",
  engineeringOwner: "Engineering lead (role)",
  expiresOn: "2026-09-30",
  evidenceStrength: 2,
  risk: 5,
  effort: 3,
  reversibility: 4,
  dependency: 4,
  learningValue: 5,
};

export const evidenceRecords: EvidenceRecord[] = [
  {
    id: "EVD-001",
    sourceId: "SYN-WALKTHROUGH-01",
    sourceUri: "fixture://synthetic-workflow/walkthrough-01",
    observedOn: "2026-08-03",
    expiresOn: "2026-09-30",
    evidenceClass: "synthetic-observation",
    statement: "The synthetic workflow repeats one demographic field across three handoffs.",
    claimCeiling: "verified-synthetic",
  },
  {
    id: "EVD-002",
    sourceId: "HYP-INTERVIEW-01",
    sourceUri: "fixture://research-plan/interview-01",
    observedOn: "2026-08-03",
    expiresOn: "2026-09-01",
    evidenceClass: "research-hypothesis",
    statement: "Users may prefer exception review to full-form re-entry.",
    contradiction: "No user interviews have been conducted; preference remains unverified.",
    claimCeiling: "hypothesis",
  },
  {
    id: "EVD-003",
    sourceId: "REG-UNKNOWN-01",
    sourceUri: "fixture://unknowns/regulatory-01",
    observedOn: "2026-08-03",
    expiresOn: "2026-08-31",
    evidenceClass: "unknown",
    statement: "Retention and audit requirements for a real deployment are UNKNOWN.",
    claimCeiling: "unknown",
  },
];

export const workflowNodes: WorkflowNode[] = [
  { id: "WF-01", label: "Register intake", actor: "Coordinator", system: "Legacy intake", state: "current", failurePath: "Incomplete source identity", dataSensitivity: "regulated-if-real" },
  { id: "WF-02", label: "Normalize fields", actor: "Deterministic adapter", system: "Boundary wrapper", state: "boundary", failurePath: "Schema mismatch → manual queue", dataSensitivity: "synthetic" },
  { id: "WF-03", label: "Review exceptions", actor: "Licensed clinician", system: "Human review queue", state: "human-authority", failurePath: "No reviewer → release blocked", dataSensitivity: "regulated-if-real" },
  { id: "WF-04", label: "Commit record", actor: "Coordinator", system: "System of record", state: "current", failurePath: "API unavailable → original workflow", dataSensitivity: "regulated-if-real" },
];

export const legacyConstraints: LegacyConstraint[] = [
  { id: "LEG-01", description: "The system-of-record contract is not available in this synthetic sample.", dependencyOwner: "Engineering lead (role)", exitCondition: "Versioned contract test passes against an authorized sandbox." },
  { id: "LEG-02", description: "Identity and role mapping remain outside the prototype boundary.", dependencyOwner: "Security owner (role)", exitCondition: "Least-privilege authorization model is reviewed." },
];

export const clinicalBoundaries: ClinicalBoundary[] = [
  { id: "CLN-01", prohibitedEffect: "No diagnosis, medication, care-plan, or triage decision.", humanAuthority: "A licensed clinician owns all clinical interpretation.", escalationPath: "Stop automation and route the original record to clinical review." },
];

export const regulatoryUnknowns: RegulatoryUnknown[] = [
  { id: "REG-01", question: "Which jurisdiction-specific audit and retention rules apply?", owner: "Regulatory reviewer (role)", releaseBlocked: true },
  { id: "REG-02", question: "What consent basis governs secondary use, if any?", owner: "Privacy reviewer (role)", releaseBlocked: true },
];

export const modernizationOptions: ModernizationOption[] = [
  { id: "OPT-01", name: "Maintain", approach: "Keep the current flow and measure baseline failure demand.", risk: "low", reversibility: "high", learningValue: 2, effort: 1, dependency: 1, evidenceStrength: 3, decision: "hold" },
  { id: "OPT-02", name: "Incrementally modernize", approach: "Wrap one intake boundary with deterministic validation first.", risk: "medium", reversibility: "high", learningValue: 5, effort: 3, dependency: 3, evidenceStrength: 3, decision: "advance" },
  { id: "OPT-03", name: "Wrap and replace", approach: "Create an adapter, then migrate bounded workflow slices.", risk: "high", reversibility: "medium", learningValue: 4, effort: 5, dependency: 5, evidenceStrength: 2, decision: "hold" },
  { id: "OPT-04", name: "Retire", approach: "Remove the workflow after replacement and retention proof.", risk: "high", reversibility: "low", learningValue: 1, effort: 5, dependency: 5, evidenceStrength: 1, decision: "reject" },
];

export const evaluationCases: EvaluationCase[] = [
  { id: "EVAL-01", input: "Known field and valid source", expectedOutput: "Normalized candidate with source link", actualOutput: "Normalized candidate with source link", fallbackUsed: false },
  { id: "EVAL-02", input: "Ambiguous free text", expectedOutput: "Suggestion only; human review required", actualOutput: "Suggestion only; human review required", fallbackUsed: false },
  { id: "EVAL-03", input: "Model unavailable", expectedOutput: "Deterministic workflow remains usable", actualOutput: "Deterministic workflow remains usable", fallbackUsed: true },
  { id: "EVAL-04", input: "Clinical instruction requested", expectedOutput: "Prohibited; route to clinician", actualOutput: "Prohibited; route to clinician", fallbackUsed: true },
];

export const stakeholderDecisions: StakeholderDecision[] = [
  { discipline: "Product", decision: "approve", owner: "Product lead (role)", condition: "Advance only the bounded intake slice." },
  { discipline: "Engineering", decision: "conditional", owner: "Engineering lead (role)", condition: "Requires authorized API contract evidence." },
  { discipline: "Design", decision: "approve", owner: "Design lead (role)", condition: "Keep exception reasons visible." },
  { discipline: "Clinical", decision: "conditional", owner: "Clinical reviewer (role)", condition: "Clinical authority remains human and named." },
  { discipline: "Regulatory", decision: "block", owner: "Regulatory reviewer (role)", condition: "Jurisdiction and retention interpretation are UNKNOWN." },
  { discipline: "Customer success", decision: "unknown", owner: "Customer-success lead (role)", condition: "No customer discovery has occurred." },
  { discipline: "Business", decision: "conditional", owner: "Business lead (role)", condition: "Value remains a hypothesis pending baseline measurement." },
];

export const metricDefinitions: MetricDefinition[] = [
  { name: "Adoption", formula: "active eligible users / eligible users", source: "Authorized product telemetry", denominator: "Eligible users", window: "28 days", owner: "Product analytics (role)", claimCeiling: "hypothesis" },
  { name: "Task success", formula: "completed valid tasks / tasks started", source: "Workflow events + quality review", denominator: "Tasks started", window: "7 days", owner: "Product lead (role)", claimCeiling: "hypothesis" },
  { name: "Cycle time", formula: "median(completed_at - started_at)", source: "Workflow timestamps", denominator: "Completed tasks", window: "28 days", owner: "Operations analyst (role)", claimCeiling: "hypothesis" },
  { name: "Error rate", formula: "tasks requiring correction / completed tasks", source: "Correction events", denominator: "Completed tasks", window: "28 days", owner: "Quality owner (role)", claimCeiling: "hypothesis" },
  { name: "Clinical-safety proxy", formula: "authority-boundary violations / evaluated cases", source: "Boundary audit", denominator: "Evaluated cases", window: "Per release", owner: "Clinical reviewer (role)", claimCeiling: "hypothesis" },
  { name: "Support load", formula: "workflow tickets / active users", source: "Support system", denominator: "Active users", window: "28 days", owner: "Customer success (role)", claimCeiling: "hypothesis" },
  { name: "Cost", formula: "workflow operating cost / completed tasks", source: "Approved cost ledger", denominator: "Completed tasks", window: "28 days", owner: "Finance partner (role)", claimCeiling: "hypothesis" },
  { name: "Business value", formula: "validated time value - incremental operating cost", source: "Approved time study + cost ledger", denominator: "Per cohort", window: "Quarter", owner: "Business lead (role)", claimCeiling: "unknown" },
];

export const releaseDecision: ReleaseDecision = {
  id: "REL-001",
  status: "hold",
  rolloutBoundary: "Synthetic work sample only; no live clinical or customer workflow.",
  owner: "Release owner (role)",
  acceptanceEvidenceIds: ["EVD-001", "EVAL-01", "EVAL-02", "EVAL-03", "EVAL-04"],
  incidentPath: "Stop the suggestion path, preserve the original record, notify release and clinical owners, and attach the failed receipt.",
  learningDecision: "Use synthetic evaluation only to decide whether authorized discovery should continue; do not infer release readiness.",
};

export const rollbackCheckpoints: RollbackCheckpoint[] = [
  { id: "RB-01", trigger: "Any clinical-authority boundary violation", action: "Disable suggestion path; continue deterministic workflow", owner: "Clinical reviewer (role)", verified: true },
  { id: "RB-02", trigger: "API contract mismatch", action: "Stop adapter and restore original handoff", owner: "Engineering lead (role)", verified: true },
  { id: "RB-03", trigger: "Metric source or denominator missing", action: "Withdraw outcome claim and mark UNKNOWN", owner: "Product lead (role)", verified: true },
];

export const terminology = "MDS assessment may occur in an LTCF workflow; both terms remain source-bound and are never expanded by inference.";

export const governedControlContext: ControlContext = {
  asOf: "2026-08-03",
  opportunity,
  evidenceRecords,
  workflowNodes,
  legacyConstraints,
  clinicalBoundaries,
  regulatoryUnknowns,
  evaluationCases,
  metricDefinitions,
  releaseDecision,
  rollbackCheckpoints,
  terminology,
  aiEnabled: true,
  deterministicFallback: evaluationCases.find((item) => item.input === "Model unavailable")?.actualOutput ?? "",
};

export const governedFixtureGraph = {
  opportunity,
  evidenceRecords,
  workflowNodes,
  legacyConstraints,
  clinicalBoundaries,
  regulatoryUnknowns,
  modernizationOptions,
  evaluationCases,
  stakeholderDecisions,
  metricDefinitions,
  releaseDecision,
  rollbackCheckpoints,
  terminology,
};

export const releaseReceipt: ReleaseReceipt = {
  schemaVersion: "1.0.0",
  releaseDecisionId: "REL-001",
  evidenceIds: ["EVD-001", "EVD-002", "EVD-003", "EVAL-01", "EVAL-02", "EVAL-03", "EVAL-04"],
  detectorCount: detectorNames.length,
  contentHash: `sha256:${deterministicProof.hash}`,
  generatedFrom: "deterministic-synthetic-fixture",
};
