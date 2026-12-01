import { Request, Response, NextFunction } from "express";
import * as aiService from "../services/ai.service";
import {
  ApiResponse,
  GenerateDishRequest,
  ValidatedGeneratedDish,
} from "@app/shared";

export const generateDish = async (
  req: Request<{}, {}, GenerateDishRequest>,
  res: Response<
    ApiResponse<
      ValidatedGeneratedDish | { canFulfill: false; explanation: string }
    >
  >,
  _next: NextFunction,
) => {
  const generatedDish = await aiService.generateDish(req.body.message);

  const canFulfill = !("canFulfill" in generatedDish);

  return res.json({
    success: true,
    message: canFulfill
      ? "Lyckades att generera maträtt"
      : "Kunde inte uppfylla kundens önskemål",
    data: generatedDish,
  });
};
