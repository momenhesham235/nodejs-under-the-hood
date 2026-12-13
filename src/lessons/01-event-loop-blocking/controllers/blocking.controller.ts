import type { Request, Response, NextFunction } from "express";
import { runBlockingTask } from "../services/bad-blocking.service.js";
import { generateReportInWorker } from "../services/good-worker.service.js";

/**
 *
 * @param _req
 * @param res
 */
export function getBlockingReport(_req: Request, res: Response): void {
  const result = runBlockingTask();

  res.status(200).json({
    lesson: "01-event-loop-blocking",
    approach: "bad-code",
    message: "The Main JavaScript Thread was blocked intentionally.",
    ...result,
  });
}

/**
 *
 * @param _req
 * @param res
 * @param next
 */
export async function goodBlockingController(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await generateReportInWorker(5000);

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
