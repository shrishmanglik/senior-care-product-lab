import Link from "next/link";
import { ArrowLeft, BadgeCheck, CircleAlert, ExternalLink, FileCheck2, GitCommitHorizontal, ShieldCheck } from "lucide-react";
import { detectorNames } from "@/domain/controls";

const gates = [
  ["Paired bad / good controls", "15 specs / 30 assertions", "Each displayed-graph mutation is rejected; the clean graph passes in the same specification"],
  ["Detector mutation controls", "15 / 15 killed", "Disabled detector fails closed; clean control passes in same run"],
  ["Terminology seed control", "1 test", "Deliberate LTFC seed is rejected by the LTCF detector"],
  ["Integration chain", "3 tests", "Evidence through receipt remains inspectable"],
  ["Interactive state model", "3 tests", "Eight states, surface navigation, and commit binding"],
  ["Browser matrix", "8 cases × 2 runs", "Every ready surface and shared state: desktop + mobile accessibility, links, keyboard flow, overflow, and screenshots"],
] as const;

export default function ProofPage() {
  const commit = process.env.NEXT_PUBLIC_COMMIT_SHA ?? process.env.VERCEL_GIT_COMMIT_SHA ?? "local-unbound";
  return <main className="proof-page">
    <nav><Link href="/"><ArrowLeft />Return to product lab</Link><span className="proof-badge"><ShieldCheck />synthetic proof</span></nav>
    <header className="proof-header"><p className="eyebrow">Verification receipt</p><h1>Proof before claim.</h1><p>This page separates what the repository demonstrates from what remains unverified. Runtime deployment metadata binds the visible build to its source commit.</p><div className="commit-chip"><GitCommitHorizontal /><span>Visible build commit</span><code>{commit}</code></div></header>
    <section className="proof-section"><div className="proof-section-title"><div><p className="eyebrow">Control evidence</p><h2>Deterministic gates</h2></div><span>Exact counts, repeated where stated</span></div><div className="gate-list">{gates.map(([name, count, detail]) => <article key={name}><BadgeCheck /><div><strong>{name}</strong><p>{detail}</p></div><code>{count}</code></article>)}</div></section>
    <section className="proof-section"><div className="proof-section-title"><div><p className="eyebrow">Detector registry</p><h2>15 fail-closed controls</h2></div><span>paired + mutated</span></div><div className="proof-detectors">{detectorNames.map((name, index) => <div key={name}><span>{String(index + 1).padStart(2, "0")}</span><code>{name}</code><BadgeCheck aria-label="covered" /></div>)}</div></section>
    <section className="proof-split"><article className="proof-card verified"><FileCheck2 /><p className="eyebrow">Verified by repository evidence</p><h2>What this proves</h2><ul><li>A complete synthetic product-management chain is inspectable.</li><li>Controls reject named bad fixtures and accept clean fixtures.</li><li>Every detector is mutation-tested and fails closed when disabled.</li><li>The UI exposes eight intentional states on desktop and mobile.</li><li>The deterministic receipt is content-addressed and repeatable.</li></ul><a href="/proof/deterministic-run.json">Open deterministic receipt <ExternalLink /></a></article>
      <article className="proof-card unknown"><CircleAlert /><p className="eyebrow">Evidence ceiling</p><h2>What remains UNKNOWN</h2><ul><li>Employer or vendor adoption, endorsement, or use.</li><li>Customer demand, usability, and outcome improvement.</li><li>Clinical safety or regulatory acceptance.</li><li>Production architecture, data integration, and provider fit.</li><li>Revenue, operating cost, or commercial viability.</li></ul></article></section>
    <section className="proof-note"><strong>Exact-SHA verification note</strong><p>The public deployment displays the commit injected by its build provider. Fresh-clone and hosted-CI evidence is recorded in the draft pull request and repository proof report because those checks are commit-specific external events.</p></section>
  </main>;
}
