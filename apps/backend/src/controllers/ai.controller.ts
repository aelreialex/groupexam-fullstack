import { Request, Response, NextFunction } from "express";
import * as aiService from "../services/ai.service";
import {
  ApiResponse,
  GenerateDishRequest,
  ValidatedGeneratedDish,
} from "@app/shared";

export const generateDish = async (
  req: Request<{}, {}, GenerateDishRequest>,
  res: Response<ApiResponse<ValidatedGeneratedDish>>,
  _next: NextFunction,
) => {
  const generatedDish = await aiService.generateDish(req.body.message);

  return res.json({
    success: true,
    message: "Lyckades att generera maträtt",
    data: generatedDish,
  });
};
