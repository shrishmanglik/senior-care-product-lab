# SeniorCare Product Lab

A public, recruiter-inspectable product-management work sample for a synthetic senior-care documentation modernization problem. It connects discovery evidence to strategy, technical boundaries, bounded automation evaluation, cross-functional review, outcome definitions, release control, rollback, and a content-addressed receipt.

This repository uses only deterministic synthetic fixtures. It is not affiliated with or endorsed by PointClickCare or any employer, customer, care provider, or software vendor. It contains no patient, resident, customer, candidate, or employer data. Employer use, customer validation, implementation outcomes, clinical safety, regulatory acceptance, demand, and revenue are **UNKNOWN**.

## What to inspect

- **Product brief** — problem, user, evidence ceiling, ownership, and current decision.
- **Discovery evidence** — observations, hypotheses, contradictions, unknowns, source identity, and freshness.
- **Current-state map** — legacy constraints, API boundaries, failure paths, data sensitivity, and human clinical authority.
- **Strategy and roadmap** — maintain, incrementally modernize, wrap-and-replace, and retire options with explicit trade-offs.
- **Modernization lab** — deterministic core, replaceable suggestion edge, evaluation fixtures, prohibited effects, fallback, and 15 controls.
- **Cross-functional review** — independent product, engineering, design, clinical, regulatory, customer-success, and business decisions.
- **Outcome model** — formula, source, denominator, window, owner, and claim ceiling for eight metric families.
- **Release and recovery** — acceptance boundary, release-blocking unknowns, rollback checkpoints, and exact receipt.
- **Proof report** — visible commit binding, gate inventory, detector registry, verified claims, and bounded unknowns.

Every product surface supports `empty`, `loading`, `ready`, `blocked`, `failed`, `recovery`, `superseded`, and `UNKNOWN` states.

## Architecture

- Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4
- Zustand for the interactive surface/state explorer
- Typed domain contracts and credential-free local fixtures
- Vitest for paired controls, detector mutations, integration, and component behavior
- Playwright and axe-core for browser, keyboard, link, responsive, and accessibility evidence
- GitHub Actions for substantive hosted validation
- Vercel preview deployment with provider-injected exact commit metadata

AI is a bounded, replaceable suggestion interface. The core workflow is deterministic and remains usable when AI is disabled or unavailable.

## Deterministic controls

`SOURCE_IDENTITY`, `SOURCE_FRESHNESS`, `EVIDENCE_CLASS`, `CLINICAL_AUTHORITY`, `REGULATORY_UNKNOWN`, `MDS_LTCF_TERM_GUARD`, `LEGACY_DEPENDENCY`, `API_BOUNDARY`, `ZERO_INPUT`, `AI_FALLBACK`, `METRIC_DEFINITION`, `OUTCOME_CLAIM`, `RELEASE_COMPLETENESS`, `ROLLBACK_READINESS`, and `CLAIM_CEILING`.

The governed specification deliberately contains the misspelling `MDS_LTFC_TERM_GUARD`; the implemented `MDS_LTCF_TERM_GUARD` test rejects that token. Each detector evaluates the same governed fixture graph rendered by the product, has one bad graph mutation paired with a clean control, and has a disabled-detector mutation test. The receipt hashes the complete governed graph plus actual control results; changing governed content changes the hash and restoring it reproduces identical bytes.

## Run locally

```powershell
npm.cmd ci
npm.cmd run proof:generate
npm.cmd run dev
```

Open `http://localhost:3000`. No environment variables, external APIs, provider accounts, or secrets are required.

## Exact gate commands

```powershell
# Focused controls twice
npm.cmd run test:unit
npm.cmd run test:unit

# Full unit/integration/component suite twice
npm.cmd test
npm.cmd test

# Deterministic bytes and hash twice in one process, then repeat the process
npm.cmd run proof:check
npm.cmd run proof:check

# Static and production gates
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run linkcheck
npm.cmd run build
git diff --check

# Browser, accessibility, link, keyboard, desktop, and mobile gates twice
npx.cmd playwright install chromium
npm.cmd run test:e2e
npm.cmd run test:e2e
```

The browser matrix contains 8 cases per run (4 scenarios across desktop and mobile), scans every ready surface and every shared non-ready state with axe, checks overflow and links, and captures all eight ready surfaces at both viewports.

## Evidence interpretation

A local pass proves only the checked local source. A hosted CI pass proves only the exact workflow head that executed substantive steps. A Vercel deployment proves only that the synthetic work sample resolved at the visible provider-injected commit. None proves employer use, customer demand, clinical safety, regulatory acceptance, commercial outcomes, or production readiness.

See [`docs/build-spec.md`](docs/build-spec.md) for the governed contract and the public `/proof` route for the runtime proof report.
