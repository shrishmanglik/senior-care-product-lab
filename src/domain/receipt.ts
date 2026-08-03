import { createHash } from "node:crypto";
import { runControls, type ControlContext } from "./controls";

export function stableValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stableValue);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([key, child]) => [key, stableValue(child)]));
  }
  return value;
}

export function createGovernedReceipt(graph: object, controlContext: ControlContext) {
  const governed = stableValue({ ...graph, controlResults: runControls(controlContext) });
  const bytes = `${JSON.stringify(governed)}\n`;
  return {
    governed,
    bytes,
    byteLength: Buffer.byteLength(bytes),
    hashAlgorithm: "sha256" as const,
    hash: createHash("sha256").update(bytes).digest("hex"),
  };
}
