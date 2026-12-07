import { Router } from "express";
import * as menuController from "../controllers/menu.controller";

const router = Router();

router.get("/", menuController.getMenu);
router.post("/products", menuController.createProduct);

export default router;
