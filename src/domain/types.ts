export type SurfaceState =
  | "empty"
  | "loading"
  | "ready"
  | "blocked"
  | "failed"
  | "recovery"
  | "superseded"
  | "unknown";

export type ClaimCeiling = "verified-synthetic" | "hypothesis" | "unknown";

export interface ProductOpportunity {
  id: string;
  title: string;
  affectedUser: string;
  outcomeHypothesis: string;
  productOwner: string;
  clinicalReviewer: string;
  regulatoryReviewer: string;
  engineeringOwner: string;
  expiresOn: string;
  evidenceStrength: number;
  risk: number;
  effort: number;
  reversibility: number;
  dependency: number;
  learningValue: number;
}

export interface EvidenceRecord {
  id: string;
  sourceId: string;
  sourceUri: string;
  observedOn: string;
  expiresOn: string;
  evidenceClass: "synthetic-observation" | "research-hypothesis" | "assumption" | "unknown";
  statement: string;
  contradiction?: string;
  claimCeiling: ClaimCeiling;
}

export interface WorkflowNode {
  id: string;
  label: string;
  actor: string;
  system: string;
  state: "current" | "boundary" | "human-authority";
  failurePath: string;
  dataSensitivity: "synthetic" | "regulated-if-real";
}

export interface LegacyConstraint {
  id: string;
  description: string;
  dependencyOwner: string;
  exitCondition: string;
}

export interface ClinicalBoundary {
  id: string;
  prohibitedEffect: string;
  humanAuthority: string;
  escalationPath: string;
}

export interface RegulatoryUnknown {
  id: string;
  question: string;
  owner: string;
  releaseBlocked: boolean;
}

export interface RoadmapDecision {
  id: string;
  optionId: string;
  status: "advance" | "hold" | "reject";
  rationale: string;
  evidenceNeeded: string;
  sequence: number;
}

export interface ModernizationOption {
  id: string;
  name: "Maintain" | "Incrementally modernize" | "Wrap and replace" | "Retire";
  approach: string;
  risk: "low" | "medium" | "high";
  reversibility: "low" | "medium" | "high";
  learningValue: number;
  effort: number;
  dependency: number;
  evidenceStrength: number;
  decision: "advance" | "hold" | "reject";
}

export interface EvaluationCase {
  id: string;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  fallbackUsed: boolean;
}

export interface StakeholderDecision {
  discipline: "Product" | "Engineering" | "Design" | "Clinical" | "Regulatory" | "Customer success" | "Business";
  decision: "approve" | "conditional" | "block" | "unknown";
  owner: string;
  condition: string;
}

export interface MetricDefinition {
  name: string;
  formula: string;
  source: string;
  denominator: string;
  window: string;
  owner: string;
  claimCeiling: ClaimCeiling;
}

export interface ReleaseDecision {
  id: string;
  status: "hold" | "ready" | "released";
  rolloutBoundary: string;
  owner: string;
  acceptanceEvidenceIds: string[];
  incidentPath: string;
  learningDecision: string;
}

export interface RollbackCheckpoint {
  id: string;
  trigger: string;
  action: string;
  owner: string;
  verified: boolean;
}

export interface ReleaseReceipt {
  schemaVersion: string;
  releaseDecisionId: string;
  evidenceIds: string[];
  detectorCount: number;
  contentHash: string;
  generatedFrom: "deterministic-synthetic-fixture";
}
