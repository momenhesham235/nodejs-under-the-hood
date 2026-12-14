import { Router } from "express";
import {
  testAsyncHash,
  testSyncHash,
} from "../controllers/thread-pool.controller.js";

const router = Router();

router.get("/debug/thread-pool/sync", testSyncHash);
router.get("/debug/thread-pool/async", testAsyncHash);

export default router;
