import express from "express";
import type { Express } from "express";
import { blockingRouter } from "./lessons/01-event-loop-blocking/blocking.module.js";

const app: Express = express();

app.use(express.json()); // Middleware to parse JSON request bodies

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Node.js Under the Hood is running",
  });
});

app.use("/api", blockingRouter); // Mount the blockingRouter for handling routes under /api

export default app;
