import { Router } from "express";
import * as aiController from "../controllers/ai.controller";
import { zodValidate } from "../middlewares/validateBody.middleware";
import { generateDishRequestSchema } from "@app/shared";
import { aiRateLimiter } from "../middlewares/rateLimit.middleware";

const router = Router();

router.post(
  "/",
  aiRateLimiter,
  zodValidate(generateDishRequestSchema),
  aiController.generateDish,
);

export default router;
