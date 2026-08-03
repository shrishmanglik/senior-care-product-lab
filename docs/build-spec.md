# SeniorCare Product Lab — Governed Build Specification

## Purpose and evidence ceiling

Build a public, recruiter-inspectable work sample for the PointClickCare Senior Care Product Manager application. Use only synthetic fixtures. Do not use PointClickCare systems, data, accounts, employer-specific architecture, or trademarks in product branding. The repository shell is verified at `https://github.com/shrishmanglik/senior-care-product-lab` at initial commit `decf1cff997b58bde63111d787a589b7ede6596a`. Implementation, deployment, employer use, customer use, clinical outcomes, regulatory acceptance, demand, and revenue remain UNKNOWN until separately proven.

## Product promise

SeniorCare Product Lab turns one synthetic clinical-documentation modernization problem into an inspectable product-management chain: discovery evidence, clinical and regulatory unknowns, strategy, roadmap trade-offs, engineering constraints, AI-feature evaluation, human authority, release decision, rollback, and an exact receipt.

## Primary workflow

1. Register the synthetic workflow, affected user, desired provider/resident outcome hypothesis, product owner, clinical reviewer, regulatory reviewer, engineering owner, and expiry.
2. Separate verified source facts from user-research hypotheses, business assumptions, clinical unknowns, regulatory unknowns, and unverified outcome claims.
3. Map the current workflow, legacy constraint, dependency, API boundary, failure path, data sensitivity, and human clinical authority.
4. Score opportunities with explicit outcome, evidence strength, risk, effort, reversibility, dependency, and learning value.
5. Compare maintain, incrementally modernize, wrap-and-replace, and retire options without preselecting AI.
6. Define one bounded AI or deterministic-automation slice with inputs, outputs, prohibited effects, fallback, owner, evaluation fixtures, and stop rules.
7. Run paired good/bad controls for evidence identity, source freshness, MDS/LTCF term handling, clinical-authority boundaries, metric definitions, model fallback, release completeness, and rollback readiness.
8. Route the decision through product, engineering, design, clinical, regulatory, and business review.
9. Emit a discovery brief, strategy narrative, roadmap decision, PRD slice, acceptance evidence, release/rollback plan, stakeholder handoff, and content-addressed receipt.

## Recruiter-facing surfaces

- Product brief: problem, user, context, evidence ceiling, decision owner, and current state.
- Discovery evidence: observations, hypotheses, contradictions, unknowns, and interview/research plan.
- Current-state map: workflow, legacy dependencies, API boundaries, risks, and human-authority points.
- Strategy and roadmap: objectives, alternatives, explicit trade-offs, sequencing, dependencies, and evidence needed to advance.
- Modernization lab: deterministic rule versus AI option, fixtures, evaluation metrics, failure paths, fallback, and prohibited effects.
- Cross-functional review: product, engineering, design, clinical, regulatory, customer-success, and business decisions kept separate.
- Outcome model: adoption, task success, cycle time, error rate, clinical-safety proxy, support load, cost, and business-value hypothesis each with formula, source, denominator, window, owner, and claim ceiling.
- Release and recovery: acceptance evidence, rollout boundary, rollback checkpoint, incident path, learning decision, and exact receipt.

Every surface must include empty, loading, ready, blocked, failed, recovery, superseded, and UNKNOWN states. Desktop and mobile layouts must be intentional, keyboard-operable, and accessible.

## Architecture and controls

Next.js 16 App Router, TypeScript, Tailwind CSS, shadcn/ui-compatible primitives, Zustand only where needed, React Hook Form plus Zod, Vitest, and Playwright. Data is synthetic and local by default. The application has typed contracts for every governed entity, and AI is a bounded replaceable suggestion interface.

Implement `SOURCE_IDENTITY`, `SOURCE_FRESHNESS`, `EVIDENCE_CLASS`, `CLINICAL_AUTHORITY`, `REGULATORY_UNKNOWN`, `MDS_LTCF_TERM_GUARD`, `LEGACY_DEPENDENCY`, `API_BOUNDARY`, `ZERO_INPUT`, `AI_FALLBACK`, `METRIC_DEFINITION`, `OUTCOME_CLAIM`, `RELEASE_COMPLETENESS`, `ROLLBACK_READINESS`, and `CLAIM_CEILING`. The misspelling `MDS_LTFC_TERM_GUARD` is a deliberate negative-control seed.

## Quality and delivery contract

Bad fixtures fail and good fixtures pass; detector mutations are killed with a clean control in the same run. Unit, integration, and browser suites pass twice. Typecheck, lint, build, accessibility, link, whitespace, determinism, visual, exact-SHA fresh-clone, hosted CI, public deployment, and distinct-session review all gate completion. Work occurs only on a non-default isolated branch. The draft pull request must include the specification, screenshots, proof report, and exact commands. Do not merge.

Done requires a public exact commit, draft PR, green substantive gates, exact-commit deployment, and distinct reviewer acceptance. Until then, the work sample remains in progress.
