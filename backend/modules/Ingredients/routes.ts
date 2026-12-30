import { Router } from "express";

import {
    getIngredients,
    getIngredientById,
    getIngredientCategories,
    addIngredient,
    deleteIngredient
} from "./controller.ts";

import { authenticate } from "../../middlewares/auth.ts";


const router = Router();


router.use(authenticate);


router.get("/", getIngredients);

router.get("/categories", getIngredientCategories);

router.get("/:id", getIngredientById);

router.post("/", addIngredient);

router.delete("/:id", deleteIngredient);


export default router;