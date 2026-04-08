import { Router } from "express";
import { getProvisionByIdHandler, submitProvisionHandler } from "./handler";
import { authMiddleware } from "./auth.middleware";
import { validationMiddleware } from "./validation.middleware";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

router.get("/provision/:requestId", authMiddleware, getProvisionByIdHandler);

router.post(
  "/provision",
  authMiddleware,
  validationMiddleware,
  submitProvisionHandler,
);

export default router;
