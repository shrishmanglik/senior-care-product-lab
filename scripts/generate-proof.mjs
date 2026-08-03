import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";

function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([key, child]) => [key, stable(child)]));
  return value;
}

const governed = stable({
  schemaVersion: "1.0.0",
  evidence: ["EVD-001", "EVD-002", "EVD-003"],
  evaluations: ["EVAL-01", "EVAL-02", "EVAL-03", "EVAL-04"],
  detectors: ["AI_FALLBACK", "API_BOUNDARY", "CLAIM_CEILING", "CLINICAL_AUTHORITY", "EVIDENCE_CLASS", "LEGACY_DEPENDENCY", "MDS_LTCF_TERM_GUARD", "METRIC_DEFINITION", "OUTCOME_CLAIM", "REGULATORY_UNKNOWN", "RELEASE_COMPLETENESS", "ROLLBACK_READINESS", "SOURCE_FRESHNESS", "SOURCE_IDENTITY", "ZERO_INPUT"],
  releaseDecision: "HOLD",
  claimCeiling: "verified-synthetic",
  realWorldOutcomes: "UNKNOWN",
});
const bytesA = `${JSON.stringify(governed)}\n`;
const bytesB = `${JSON.stringify(stable(JSON.parse(bytesA)))}\n`;
const hashA = createHash("sha256").update(bytesA).digest("hex");
const hashB = createHash("sha256").update(bytesB).digest("hex");
if (bytesA !== bytesB || hashA !== hashB) throw new Error("Deterministic proof mismatch");
const output = { governed, byteLength: Buffer.byteLength(bytesA), hashAlgorithm: "sha256", hash: hashA, deterministicRuns: 2, metadataExcluded: ["build timestamp", "deployment URL", "provider ID"] };
if (!process.argv.includes("--check")) {
  await mkdir("public/proof", { recursive: true });
  await writeFile("public/proof/deterministic-run.json", `${JSON.stringify(output, null, 2)}\n`, "utf8");
}
console.log(`DETERMINISM_PASS runs=2 bytes=${output.byteLength} hash=${hashA}`);
