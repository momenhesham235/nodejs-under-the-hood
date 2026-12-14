import type { Request, Response, NextFunction } from "express";
import { runAsyncHash, runSyncHash } from "../services/thread-pool.service.js";

export const testSyncHash = (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = runSyncHash();

    res.status(200).json({
      success: true,
      message: "Synchronous hash completed",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const testAsyncHash = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await runAsyncHash();

    res.status(200).json({
      success: true,
      message: "Asynchronous hash completed",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
