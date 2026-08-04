"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Activity, ArrowRight, BadgeCheck, Boxes, Braces, ChevronRight, CircleAlert, ClipboardCheck, FileCheck2, FlaskConical, GitBranch, HeartPulse, LockKeyhole, Radar, RefreshCcw, Route, Scale, ShieldCheck, Sparkles, Target, UsersRound, type LucideIcon } from "lucide-react";
import { useLabStore, type SurfaceId } from "@/store/lab-store";
import type { SurfaceState } from "@/domain/types";
import { clinicalBoundaries, evaluationCases, evidenceRecords, governedControlContext, legacyConstraints, metricDefinitions, modernizationOptions, opportunity, regulatoryUnknowns, releaseDecision, releaseReceipt, rollbackCheckpoints, stakeholderDecisions, workflowNodes } from "@/domain/fixtures";
import { detectorNames, runControls } from "@/domain/controls";
import { evaluateCase, scoreModernizationOption } from "@/domain/decisions";

const surfaces: { id: SurfaceId; label: string; kicker: string; icon: LucideIcon }[] = [
  { id: "brief", label: "Product brief", kicker: "Frame", icon: Target },
  { id: "discovery", label: "Discovery evidence", kicker: "Learn", icon: Radar },
  { id: "current-state", label: "Current-state map", kicker: "Map", icon: Route },
  { id: "roadmap", label: "Strategy & roadmap", kicker: "Decide", icon: GitBranch },
  { id: "modernization", label: "Modernization lab", kicker: "Evaluate", icon: FlaskConical },
  { id: "review", label: "Cross-functional review", kicker: "Align", icon: UsersRound },
  { id: "outcomes", label: "Outcome model", kicker: "Measure", icon: Activity },
  { id: "release", label: "Release & recovery", kicker: "Control", icon: ShieldCheck },
];
const states: SurfaceState[] = ["empty", "loading", "ready", "blocked", "failed", "recovery", "superseded", "unknown"];
const stateCopy: Record<Exclude<SurfaceState, "ready">, [string, string, string]> = {
  empty: ["No governed record", "This surface has no synthetic record yet. Nothing is inferred from absence.", "Register a synthetic record"],
  loading: ["Resolving evidence graph", "Source identity and dependency links are being checked before this surface renders.", "Wait for deterministic checks"],
  blocked: ["Decision is blocked", "A required owner, authority boundary, or source-class check failed closed.", "Inspect blocking controls"],
  failed: ["Evaluation failed", "The last governed run rejected a required control. No release claim was emitted.", "Open failure receipt"],
  recovery: ["Recovery in progress", "The suggestion path is disabled. The original deterministic workflow remains available.", "Review rollback checkpoint"],
  superseded: ["Record superseded", "A newer decision receipt replaced this record; this version remains visible for audit continuity.", "Open current receipt"],
  unknown: ["Evidence is UNKNOWN", "The required evidence class is unavailable. This is a finding, not an invitation to infer.", "Assign evidence owner"],
};

function Pill({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "good" | "warn" | "bad" | "blue" }) { return <span className={`pill tone-${tone}`}>{children}</span>; }
function Heading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) { return <div className="section-heading"><p className="eyebrow">{eyebrow}</p><h2>{title}</h2><p>{description}</p></div>; }
function PanelTitle({ icon: Icon, title, extra }: { icon: LucideIcon; title: string; extra?: React.ReactNode }) { return <div className="panel-title"><Icon aria-hidden="true" /><h3>{title}</h3>{extra}</div>; }
function StateBoundary({ state, children, onAction }: { state: SurfaceState; children: React.ReactNode; onAction: () => void }) {
  if (state === "ready") return <>{children}</>;
  const copy = stateCopy[state];
  return <div className={`state-boundary state-${state}`} role={state === "failed" || state === "blocked" ? "alert" : "status"}><div className="state-icon">{state === "loading" ? <RefreshCcw className="spin" /> : <CircleAlert />}</div><p className="eyebrow">{state}</p><h2>{copy[0]}</h2><p>{copy[1]}</p>{state === "failed" ? <Link className="secondary-button" href="/proof">{copy[2]}<ArrowRight /></Link> : <button type="button" className="secondary-button" onClick={onAction}>{copy[2]}<ArrowRight /></button>}</div>;
}

const registrationSchema = z.object({
  workflow: z.string().min(8, "Name the synthetic workflow"),
  owner: z.string().min(5, "Name the accountable role"),
  expiresOn: z.string().min(10, "Add an evidence expiry"),
});
type Registration = z.infer<typeof registrationSchema>;

function RegistrationForm() {
  const [registered, setRegistered] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<Registration>({
    resolver: zodResolver(registrationSchema),
    defaultValues: { workflow: "Synthetic documentation intake", owner: "Product lead (role)", expiresOn: "2026-09-30" },
  });
  return <article className="panel registration-panel"><PanelTitle icon={ClipboardCheck} title="Register the synthetic workflow" extra={registered ? <Pill tone="good">registered locally</Pill> : undefined} /><form onSubmit={handleSubmit(() => setRegistered(true))}><label>Workflow<input {...register("workflow")} />{errors.workflow && <span role="alert">{errors.workflow.message}</span>}</label><label>Decision owner<input {...register("owner")} />{errors.owner && <span role="alert">{errors.owner.message}</span>}</label><label>Evidence expires<input type="date" {...register("expiresOn")} />{errors.expiresOn && <span role="alert">{errors.expiresOn.message}</span>}</label><button type="submit">Validate synthetic record <ArrowRight /></button></form><small>Browser-local demonstration only. No record is sent or persisted.</small></article>;
}

function Brief() {
  return <><Heading eyebrow="Product brief / OPP-001" title="Modernize the handoff, not the clinical decision" description="One synthetic workflow, framed as a reversible product decision with a deliberately narrow evidence ceiling." />
    <div className="hero-card"><div><Pill tone="blue">Discovery</Pill><h3>{opportunity.title}</h3><p>{opportunity.outcomeHypothesis}</p></div><div className="score-orbit" aria-label="Learning value 5 out of 5"><strong>{opportunity.learningValue}/5</strong><span>learning value</span></div></div>
    <div className="stat-grid"><div className="stat-card"><span>Primary user</span><strong>{opportunity.affectedUser}</strong></div><div className="stat-card"><span>Current decision</span><strong>Advance bounded intake slice</strong></div><div className="stat-card"><span>Release posture</span><strong>Hold for real-world evidence</strong></div><div className="stat-card"><span>Evidence expiry</span><strong>{opportunity.expiresOn}</strong></div></div>
    <div className="two-col"><article className="panel"><PanelTitle icon={ClipboardCheck} title="Decision ownership" /><dl className="definition-list"><div><dt>Product</dt><dd>{opportunity.productOwner}</dd></div><div><dt>Clinical authority</dt><dd>{opportunity.clinicalReviewer}</dd></div><div><dt>Regulatory</dt><dd>{opportunity.regulatoryReviewer}</dd></div><div><dt>Engineering</dt><dd>{opportunity.engineeringOwner}</dd></div></dl></article><article className="panel callout-panel"><PanelTitle icon={LockKeyhole} title="Evidence ceiling" /><p>This proves a synthetic product-management method. Employer use, customer validation, implementation outcomes, clinical safety, regulatory acceptance, demand, and revenue remain <strong>UNKNOWN</strong>.</p><Pill tone="warn">Synthetic evidence only</Pill></article></div><RegistrationForm /></>;
}

function Discovery() {
  return <><Heading eyebrow="Discovery evidence" title="Facts, hypotheses, assumptions, and unknowns stay separate" description="Every statement carries source identity, freshness, class, contradiction, and claim ceiling." />
    <div className="evidence-stack">{evidenceRecords.map((r) => <article className="evidence-card" key={r.id}><div className="evidence-rail" /><div className="evidence-main"><div className="card-topline"><span className="mono">{r.id}</span><Pill tone={r.evidenceClass === "unknown" ? "warn" : r.evidenceClass === "synthetic-observation" ? "good" : "blue"}>{r.evidenceClass}</Pill></div><h3>{r.statement}</h3>{r.contradiction && <p className="contradiction"><CircleAlert />{r.contradiction}</p>}<div className="metadata-row"><span>Source <b>{r.sourceId}</b></span><span>Expires <b>{r.expiresOn}</b></span><span>Ceiling <b>{r.claimCeiling}</b></span></div></div></article>)}</div>
    <article className="panel research-plan"><PanelTitle icon={Radar} title="Next research plan" /><div className="research-steps"><span>01 <b>Observe</b> authorized task completion</span><ChevronRight /><span>02 <b>Interview</b> coordinators and reviewers</span><ChevronRight /><span>03 <b>Validate</b> contradictions</span><ChevronRight /><span>04 <b>Re-score</b> the opportunity</span></div></article></>;
}

function CurrentState() {
  return <><Heading eyebrow="Current-state map" title="The boundary is the product" description="Workflow, system ownership, failure paths, sensitivity, and human authority are visible before solution selection." />
    <div className="workflow" aria-label="Synthetic documentation workflow">{workflowNodes.map((n, i) => <div className="workflow-step" key={n.id}><article className={`workflow-card ${n.state}`}><div className="card-topline"><span className="mono">{n.id}</span><Pill tone={n.state === "human-authority" ? "warn" : n.state === "boundary" ? "blue" : "neutral"}>{n.state}</Pill></div><h3>{n.label}</h3><p>{n.actor} · {n.system}</p><small>{n.failurePath}</small><div className="metadata-row"><span>Data sensitivity <b>{n.dataSensitivity}</b></span></div></article>{i < workflowNodes.length - 1 && <ArrowRight className="workflow-arrow" />}</div>)}</div>
    <div className="two-col"><article className="panel"><PanelTitle icon={Boxes} title="Legacy constraints" />{legacyConstraints.map((x) => <div className="constraint" key={x.id}><Pill>{x.id}</Pill><div><strong>{x.description}</strong><p>Exit: {x.exitCondition}</p></div></div>)}</article><article className="panel boundary-panel"><PanelTitle icon={HeartPulse} title="Clinical authority" />{clinicalBoundaries.map((x) => <div key={x.id}><p className="big-rule">{x.prohibitedEffect}</p><p>{x.humanAuthority}</p><small>Escalation: {x.escalationPath}</small></div>)}</article></div></>;
}

function Roadmap() {
  return <><Heading eyebrow="Strategy & roadmap" title="Choose the most learnable reversible move" description="AI is not preselected. Four paths are compared against risk, reversibility, dependency, and learning value." />
    <div className="option-grid">{modernizationOptions.map((o) => { const score = scoreModernizationOption(o); return <article className={`option-card ${o.decision}`} key={o.id}><div className="card-topline"><span className="mono">{o.id}</span><Pill tone={o.decision === "advance" ? "good" : o.decision === "reject" ? "bad" : "neutral"}>{o.decision}</Pill></div><h3>{o.name}</h3><p>{o.approach}</p><div className="option-score"><strong>{score}</strong><span>/100 computed score</span></div><div className="meter"><span style={{ width: `${score}%` }} /></div><div className="metadata-row"><span>Risk <b>{o.risk}</b></span><span>Reversible <b>{o.reversibility}</b></span><span>Learning <b>{o.learningValue}/5</b></span><span>Effort <b>{o.effort}/5</b></span><span>Dependency <b>{o.dependency}/5</b></span><span>Evidence <b>{o.evidenceStrength}/5</b></span></div></article>; })}</div>
    <article className="panel"><PanelTitle icon={Scale} title="Decision formula" /><p><code>((inverse risk × 20%) + (reversibility × 20%) + (learning × 25%) + (inverse effort × 15%) + (inverse dependency × 10%) + (evidence strength × 10%)) / 5</code></p></article>
    <article className="panel sequence-panel"><PanelTitle icon={GitBranch} title="Evidence-gated sequence" /><ol className="sequence"><li><span>Now</span><div><strong>Measure the current synthetic flow</strong><p>Establish event definitions and baseline instrumentation.</p></div></li><li><span>Next</span><div><strong>Validate one intake boundary</strong><p>Prove contract, fallback, and clinical-authority behavior.</p></div></li><li><span>Then</span><div><strong>Evaluate suggestion value</strong><p>Only after deterministic validation works.</p></div></li><li className="muted"><span>Hold</span><div><strong>Live release</strong><p>Blocked by regulatory and authorized-environment unknowns.</p></div></li></ol></article></>;
}

function Modernization() {
  const results = runControls(governedControlContext);
  const evaluatedCases = evaluationCases.map(evaluateCase);
  const passedCases = evaluatedCases.filter((item) => item.passed).length;
  return <><Heading eyebrow="Modernization lab" title="Deterministic core. Replaceable suggestion edge." description="The workflow remains usable with zero credentials. AI cannot commit, diagnose, triage, or override human authority." />
    <div className="two-col lab-choice"><article className="panel chosen-panel"><div className="choice-icon"><Braces /></div><Pill tone="good">Core path</Pill><h3>Deterministic validation</h3><p>Validate source, schema, boundary, ownership, and release completeness with inspectable rules.</p><ul><li>$0 runtime model cost</li><li>Stable fixtures and receipts</li><li>Works when model is unavailable</li></ul></article><article className="panel"><div className="choice-icon ai"><Sparkles /></div><Pill tone="blue">Replaceable edge</Pill><h3>Bounded suggestion</h3><p>Suggest a candidate summary for human review using authorized input and explicit stop rules.</p><ul><li>No clinical effects</li><li>No autonomous record write</li><li>Fallback is deterministic queue</li></ul></article></div>
    <article className="panel"><PanelTitle icon={FlaskConical} title="Evaluation fixtures" extra={<Pill tone={passedCases === evaluatedCases.length ? "good" : "bad"}>{passedCases} / {evaluatedCases.length} passed</Pill>} /><div className="evaluation-grid">{evaluatedCases.map((x) => <div className="evaluation-row" key={x.id}>{x.passed ? <BadgeCheck aria-label="passed" /> : <CircleAlert aria-label="failed" />}<div><strong>{x.id} · {x.input}</strong><p>{x.actualOutput}</p></div>{x.fallbackUsed && <Pill tone="warn">fallback</Pill>}</div>)}</div></article>
    <article className="panel control-panel"><PanelTitle icon={ShieldCheck} title="Deterministic control matrix" extra={<Pill tone="good">{results.filter((r) => r.passed).length} / {detectorNames.length}</Pill>} /><p className="panel-intro">Every detector has a paired bad/good fixture and a mutation control. Disabled detectors fail closed.</p><div className="control-grid">{results.map((r) => <div key={r.detector}><span>{r.detector}</span><BadgeCheck aria-label="passed" /></div>)}</div></article></>;
}

function Review() {
  return <><Heading eyebrow="Cross-functional review" title="Agreement is not flattened into a green check" description="Each discipline owns a separate decision, condition, and authority boundary." />
    <div className="review-grid">{stakeholderDecisions.map((x) => <article className="review-card" key={x.discipline}><div className={`decision-dot tone-${x.decision === "approve" ? "good" : x.decision === "block" ? "bad" : x.decision === "conditional" ? "warn" : "neutral"}`} /><div><div className="card-topline"><h3>{x.discipline}</h3><Pill tone={x.decision === "approve" ? "good" : x.decision === "block" ? "bad" : x.decision === "conditional" ? "warn" : "neutral"}>{x.decision}</Pill></div><p>{x.condition}</p><small>{x.owner}</small></div></article>)}</div>
    <article className="panel decision-banner"><Scale /><div><p className="eyebrow">Synthesized decision</p><h3>Advance discovery; hold any real release.</h3><p>The bounded synthetic slice is inspectable. Regulatory interpretation, customer evidence, authorized API proof, and clinical deployment acceptance remain blocking unknowns.</p></div></article></>;
}

function Outcomes() {
  return <><Heading eyebrow="Outcome model" title="A metric is not defined until every join is visible" description="Formula, source, denominator, window, owner, and claim ceiling travel together. Synthetic results are never presented as real outcomes." />
    <div className="metric-grid">{metricDefinitions.map((m, i) => <article className="metric-card" key={m.name}><div className="metric-index">{String(i + 1).padStart(2, "0")}</div><div><div className="card-topline"><h3>{m.name}</h3><Pill tone={m.claimCeiling === "unknown" ? "warn" : "blue"}>{m.claimCeiling}</Pill></div><code>{m.formula}</code><dl><div><dt>Source</dt><dd>{m.source}</dd></div><div><dt>Denominator</dt><dd>{m.denominator}</dd></div><div><dt>Window</dt><dd>{m.window}</dd></div><div><dt>Owner</dt><dd>{m.owner}</dd></div></dl></div></article>)}</div></>;
}

function Release() {
  return <><Heading eyebrow="Release & recovery" title="A hold can be the correct release decision" description="Acceptance evidence, rollout boundary, rollback triggers, incident path, and receipt are inspectable before any release claim." />
    <div className="release-hero"><div className="release-status"><span>HOLD</span></div><div><p className="eyebrow">{releaseDecision.id} · current decision</p><h3>Synthetic work sample is inspectable. Real-world release is not authorized.</h3><p>{releaseDecision.rolloutBoundary}</p></div></div>
    <div className="two-col release-columns"><article className="panel"><PanelTitle icon={RefreshCcw} title="Rollback checkpoints" />{rollbackCheckpoints.map((x) => <div className="rollback" key={x.id}><BadgeCheck /><div><strong>{x.trigger}</strong><p>{x.action}</p><small>{x.id} · {x.owner}</small></div></div>)}</article><article className="panel unknown-panel"><PanelTitle icon={CircleAlert} title="Release-blocking unknowns" />{regulatoryUnknowns.map((x) => <div className="unknown-item" key={x.id}><Pill tone="warn">BLOCKED</Pill><div><strong>{x.question}</strong><p>{x.owner}</p></div></div>)}</article></div>
    <div className="two-col"><article className="panel"><PanelTitle icon={FileCheck2} title="Acceptance evidence" /><p>{releaseDecision.acceptanceEvidenceIds.join(" · ")}</p><small>{releaseDecision.learningDecision}</small></article><article className="panel"><PanelTitle icon={CircleAlert} title="Incident path" /><p>{releaseDecision.incidentPath}</p></article></div>
    <article className="receipt" aria-label="Content-addressed release receipt"><div><p className="eyebrow">Content-addressed receipt</p><h3>{releaseReceipt.releaseDecisionId}</h3></div><div className="receipt-hash"><span>SHA-256</span><code>{releaseReceipt.contentHash.replace("sha256:", "")}</code></div><div className="receipt-meta"><span>{releaseReceipt.evidenceIds.length} evidence refs</span><span>{releaseReceipt.detectorCount} detectors</span><span>schema {releaseReceipt.schemaVersion}</span></div></article></>;
}

function Ready({ active }: { active: SurfaceId }) { return active === "brief" ? <Brief /> : active === "discovery" ? <Discovery /> : active === "current-state" ? <CurrentState /> : active === "roadmap" ? <Roadmap /> : active === "modernization" ? <Modernization /> : active === "review" ? <Review /> : active === "outcomes" ? <Outcomes /> : <Release />; }

export function ProductLab({ commitSha }: { commitSha: string }) {
  const { activeSurface, surfaceState, setActiveSurface, setSurfaceState } = useLabStore();
  const current = surfaces.find((x) => x.id === activeSurface) ?? surfaces[0];
  const choose = (id: SurfaceId) => { setActiveSurface(id); setSurfaceState("ready"); };
  const actOnState = () => {
    const destination: Record<Exclude<SurfaceState, "ready" | "failed">, SurfaceId> = { empty: "brief", loading: "current-state", blocked: "modernization", recovery: "release", superseded: "release", unknown: "discovery" };
    if (surfaceState !== "ready" && surfaceState !== "failed") choose(destination[surfaceState]);
  };
  return <div className="app-shell"><aside className="sidebar"><div className="brand-mark"><span>SC</span><div><strong>SeniorCare</strong><small>Product Lab</small></div></div><nav aria-label="Product workflow">{surfaces.map(({ id, label, kicker, icon: Icon }) => <button key={id} type="button" className={activeSurface === id ? "active" : ""} onClick={() => choose(id)} aria-current={activeSurface === id ? "page" : undefined}><Icon /><span><small>{kicker}</small>{label}</span></button>)}</nav><div className="sidebar-foot"><ShieldCheck /><p><strong>Synthetic by design</strong><br />No patient, resident, customer, or employer data.</p></div></aside>
    <div className="main-column"><header className="topbar"><div><span className="crumb">Product workflow</span><ChevronRight /><strong>{current.label}</strong></div><div className="top-actions"><Pill tone="good"><span className="pulse" /> deterministic</Pill><Link className="proof-link" href="/proof">Proof report <ArrowRight /></Link></div></header>
      <div className="mobile-nav" role="navigation" aria-label="Product workflow mobile">{surfaces.map(({ id, label }) => <button key={id} type="button" className={activeSurface === id ? "active" : ""} onClick={() => choose(id)}>{label}</button>)}</div>
      <section className="state-lab" aria-labelledby="state-label"><div><span id="state-label">Surface state</span><small>Every workflow surface supports all eight states</small></div><div className="state-tabs">{states.map((s) => <button type="button" key={s} aria-pressed={surfaceState === s} onClick={() => setSurfaceState(s)}>{s === "unknown" ? "UNKNOWN" : s}</button>)}</div></section>
      <main id="main-content" className="content" tabIndex={-1}><StateBoundary state={surfaceState} onAction={actOnState}><Ready active={activeSurface} /></StateBoundary></main>
      <footer><span>SeniorCare Product Lab · synthetic work sample</span><span className="mono">commit {commitSha.slice(0, 12)}</span><span>Not affiliated with or endorsed by any employer or vendor.</span></footer></div></div>;
}
