import { type Request, type Response, type NextFunction } from "express";
import * as menuService from "../services/menu.service";
import {
  CreateAdminProduct,
  Ingredient,
  Product,
  UpdateAdminProduct,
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

export const getIngredients = async (
  _req: Request,
  res: Response<ApiResponse<Ingredient[]>>,
  _next: NextFunction,
) => {
  const result = await menuService.getAllIngredients();

  return res.json({
    success: true,
    message: "Lyckat anrop",
    data: result,
  });
};

export const createProduct = async (
    req: Request,
    res: Response<ApiResponse<Product>>,
    _next: NextFunction,
) => {
    const body: CreateAdminProduct = req.body;

    const result = await menuService.createProduct(body);

    return res.json({
        success: true,
        message: "Produkten skapades!",
        data: result,
    });
};

export const updateProduct = async (
    req: Request<{ id: string }>,
    res: Response<ApiResponse<null>>,
    _next: NextFunction,
) => {
    const productId = req.params.id;
    const body: UpdateAdminProduct = req.body;

    await menuService.updateProduct(body, productId);

    return res.json({
        success: true,
        message: "Produkten uppdaterades!",
    });
};

export const deleteProduct = async (
    req: Request<{ id: string }>,
    res: Response<ApiResponse<null>>,
    _next: NextFunction,
) => {
    const productId = req.params.id;

    await menuService.deleteProduct(productId);

    return res.json({
        success: true,
        message: "Produkten raderades!",
    });
};

export const getAllProductsForAdmin = async (
    _req: Request,
    res: Response<ApiResponse<Menu>>,
    _next: NextFunction,
) => {
    const result = await menuService.getAllProductsForAdmin();

    return res.json({
        success: true,
        message: "Lyckat anrop",
        data: result,
    });
};
