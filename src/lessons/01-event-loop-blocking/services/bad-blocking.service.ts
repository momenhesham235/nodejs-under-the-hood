import { performance } from "node:perf_hooks";

export function runBlockingReport(durationMs = 5_000): {
  durationMs: number;
  iterations: number;
} {
  const start = performance.now();
  let iterations = 0;

  // Intentionally blocks the Main JavaScript Thread.
  while (performance.now() - start < durationMs) {
    iterations++;
  }

  return {
    durationMs: Number((performance.now() - start).toFixed(2)),
    iterations,
  };
}
