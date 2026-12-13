import { Worker } from "node:worker_threads"; // worker_threads module is used to create and manage worker threads in Node.js

interface ReportResult {
  total: number;
  iterations: number;
  durationMs: number;
}

export function generateReportInWorker(
  durationMs: number,
): Promise<ReportResult> {
  return new Promise((resolve, reject) => {

    // Create a new worker thread to run the report generation task
    const worker = new Worker(
      new URL("../workers/report.worker.js", import.meta.url),
      {
        workerData: { durationMs },
      },
    );

    worker.once("message", (result: ReportResult) => {
      resolve(result);
    });

    worker.once("error", reject);

    worker.once("exit", (code) => {
      if (code !== 0) {
        reject(new Error(`Report worker exited with code ${code}`));
      }
    });
  });
}
