import type { NextFunction, Request, Response } from "express";
import { runBlockingReport } from "../services/bad-blocking.service.js";
import { runWorkerReport } from "../services/good-worker.service.js";

export function getBlockingReport(_req: Request, res: Response): void {
  const result = runBlockingReport();

  res.status(200).json({
    lesson: "01-event-loop-blocking",
    approach: "bad-code",
    message: "The Main JavaScript Thread was blocked intentionally.",
    ...result,
  });
}

export async function getWorkerReport(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await runWorkerReport(5000);

    res.json({
      lesson: "01-event-loop-blocking",
      approach: "good-code",
      message: "CPU work was executed in a Worker Thread.",
      ...result,
    });
  } catch (error) {
    next(error);
  }
}
