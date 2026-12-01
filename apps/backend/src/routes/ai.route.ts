import { Router } from "express";
import * as aiController from "../controllers/ai.controller";
import { zodValidate } from "../middlewares/validateBody.middleware";
import { generateDishRequestSchema } from "@app/shared";

const router = Router();

router.post(
  "/",
  zodValidate(generateDishRequestSchema),
  aiController.generateDish,
);

export default router;
