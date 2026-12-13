import { Router } from "express";
import {
  getBlockingReport,
  goodBlockingController,
} from "../controllers/blocking.controller.js";

const blockingRouter = Router();

blockingRouter.get("/debug/blocking", getBlockingReport);
blockingRouter.get("/debug/good", goodBlockingController);

export default blockingRouter;
