import { Router } from "express";
import {
  getBlockingReport,
  getWorkerReport,
} from "../controllers/blocking.controller.js";

const blockingRouter = Router();

blockingRouter.get("/debug/blocking", getBlockingReport);
blockingRouter.get("/debug/good", getWorkerReport);

export default blockingRouter;
