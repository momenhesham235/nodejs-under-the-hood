import { Router } from "express";
import threadPoolRoutes from "./routes/thread-pool.routes.js";

const threadPoolRouter = Router();

threadPoolRouter.use(threadPoolRoutes);

export { threadPoolRouter };
