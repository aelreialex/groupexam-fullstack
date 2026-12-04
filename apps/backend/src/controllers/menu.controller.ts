import { type Request, type Response, type NextFunction } from "express";
import * as menuService from "../services/menu.service";
import {
  CreateAdminProduct,
  createAdminProductSchema,
  Product,
  type Menu,
} from "@app/shared";
import { type ApiResponse } from "@app/shared";

export const getMenu = async (
  _req: Request,
  res: Response<ApiResponse<Menu>>,
  _next: NextFunction,
) => {
  const result = await menuService.getMenu();

  return res.json({
    success: true,
    message: "Lyckat anrop",
    data: result,
  });
};

export const createProduct = async (
  req: Request,
  res: Response<ApiResponse<Product | null>>,
  _next: NextFunction,
) => {
  const body: CreateAdminProduct = req.body;
  console.log(body);
  const validatedBody = createAdminProductSchema.parse(body);
  console.log(validatedBody);

  const result = await menuService.createProduct(validatedBody);

  return res.json({
    success: true,
    message: "Lyckat anrop",
    data: result,
  });
};
