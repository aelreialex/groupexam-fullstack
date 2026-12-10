import { Router } from "express";
import * as menuController from "../controllers/menu.controller";
import {
    createAdminProductSchema,
    updateAdminProductSchema,
} from "@app/shared";
import { zodValidate } from "../middlewares/validateBody.middleware";
import { requireAdmin } from "../middlewares/authVerifyAdmin.middleware";

const router = Router();

router.get("/", menuController.getMenu);

router.get("/products", requireAdmin, menuController.getAllProductsForAdmin);

router.get("/ingredients", requireAdmin, menuController.getIngredients);

router.post(
    "/products",
    zodValidate(createAdminProductSchema),
    requireAdmin,
    menuController.createProduct,
);

router.patch(
    "/products/:id",
    zodValidate(updateAdminProductSchema),
    requireAdmin,
    menuController.updateProduct,
);
router.delete("/products/:id", requireAdmin, menuController.deleteProduct);

export default router;
