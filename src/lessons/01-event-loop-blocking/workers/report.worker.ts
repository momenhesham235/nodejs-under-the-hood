/**
 * parentPort: The communication channel between the main thread and the worker thread.
 * workerData: The data passed from the main thread to the worker thread.
 */
import { parentPort, workerData } from "node:worker_threads";
/**
 * The `performance` module is imported dynamically to ensure that it is only loaded when the worker thread is executed.
 * This helps to reduce the initial load time of the worker thread and improves performance.
 */
const { performance } = await import("node:perf_hooks");

interface ReportWorkerData {
  durationMs: number;
}

const { durationMs } = workerData as ReportWorkerData;

const start = performance.now();
let iterations = 0;
let total = 0;

while (performance.now() - start < durationMs) {
  total += iterations % 100;
  iterations++;
}

parentPort?.postMessage({
  total,
  iterations,
  durationMs: performance.now() - start,
});
