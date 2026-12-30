import type { Request, Response, NextFunction } from "express";

import { AddIngredientRequest } from "../../dto/IngredientsDTOs/addIngredientRequest.ts";
import { IngredientIdRequest } from "../../dto//IngredientsDTOs/ingredientIdRequest.ts";
import { IngredientQueryRequest } from "../../dto//IngredientsDTOs/ingredientQueryRequest.ts";

import {
    getAllIngredients,
    getIngredientDetails,
    getAllIngredientCategories,
    createIngredient,
    removeIngredient
} from "./service.ts";


// Get Ingredients
export async function getIngredients(req: Request, res: Response, next: NextFunction) {
    try {
        const filters = IngredientQueryRequest.parse(req.query);

        const ingredients = await getAllIngredients(filters);

        res.status(200).json({
            ingredients: ingredients
        });

    } catch (error) {
        next(error);
    }
}


// Get Ingredient By ID
export async function getIngredientById(req: Request, res: Response, next: NextFunction) {
    try {
        const data = IngredientIdRequest.parse(req.params);

        const ingredient = await getIngredientDetails(data.id);

        if (!ingredient) {
            return res.status(404).json({
                message: "Ingredient not found"
            });
        }

        res.status(200).json({
            ingredient: ingredient
        });

    } catch (error) {
        next(error);
    }
}


// Get Ingredient Categories
export async function getIngredientCategories(req: Request, res: Response, next: NextFunction) {
    try {
        const categories = await getAllIngredientCategories();

        res.status(200).json({
            categories: categories
        });

    } catch (error) {
        next(error);
    }
}


// Add Ingredient
export async function addIngredient(req: Request, res: Response, next: NextFunction) {
    try {
        const data = AddIngredientRequest.parse(req.body);

        const result = await createIngredient(data);

        if (result.error === "CATEGORY_NOT_FOUND") {
            return res.status(404).json({
                message: "Ingredient category not found"
            });
        }

        if (result.error === "INGREDIENT_EXISTS") {
            return res.status(409).json({
                message: "Ingredient already exists in this category"
            });
        }

        res.status(201).json({
            ingredient: result.ingredient
        });

    } catch (error) {
        next(error);
    }
}


// Delete Ingredient
export async function deleteIngredient(req: Request, res: Response, next: NextFunction) {
    try {
        const data = IngredientIdRequest.parse(req.params);

        const result = await removeIngredient(data.id);

        if (result.error === "INGREDIENT_NOT_FOUND") {
            return res.status(404).json({
                message: "Ingredient not found"
            });
        }

        if (result.error === "INGREDIENT_IN_USE") {
            return res.status(409).json({
                message: "Cannot delete an ingredient used in a meal item"
            });
        }

        res.status(200).json({
            message: "Ingredient deleted successfully"
        });

    } catch (error) {
        next(error);
    }
}