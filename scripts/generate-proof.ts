import { mkdir, readFile, writeFile } from "node:fs/promises";
import { governedControlContext, governedFixtureGraph } from "../src/domain/fixtures";
import { createGovernedReceipt } from "../src/domain/receipt";

async function main() {
  const runA = createGovernedReceipt(governedFixtureGraph, governedControlContext);
  const runB = createGovernedReceipt(governedFixtureGraph, governedControlContext);
  if (runA.bytes !== runB.bytes || runA.hash !== runB.hash) throw new Error("Deterministic proof mismatch");

  const output = {
    governed: runA.governed,
    byteLength: runA.byteLength,
    hashAlgorithm: runA.hashAlgorithm,
    hash: runA.hash,
    deterministicRuns: 2,
    metadataExcluded: ["build timestamp", "deployment URL", "provider ID"],
  };

  const serialized = `${JSON.stringify(output, null, 2)}\n`;
  if (process.argv.includes("--check")) {
    const existing = await readFile("public/proof/deterministic-run.json", "utf8");
    if (existing !== serialized) throw new Error("Tracked deterministic receipt is stale; run proof:generate");
  } else {
    await mkdir("public/proof", { recursive: true });
    await writeFile("public/proof/deterministic-run.json", serialized, "utf8");
  }

  console.log(`DETERMINISM_PASS runs=2 bytes=${output.byteLength} hash=${output.hash}`);
}

void main();
