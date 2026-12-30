import type { AddIngredientData } from "../../dto/IngredientsDTOs/addIngredientRequest.ts";
import type { IngredientQueryData } from "../../dto/IngredientsDTOs/ingredientQueryRequest.ts";

import {
    findAllIngredients,
    findIngredientById,
    findAllIngredientCategories,
    findIngredientCategoryById,
    insertIngredient,
    isIngredientInUse,
    deleteIngredientById
} from "./repository.ts";


// Get All Ingredients
export async function getAllIngredients(filters: IngredientQueryData) {

    const ingredients = await findAllIngredients(filters);

    return ingredients;
}


// Get Ingredient By ID
export async function getIngredientDetails(ingredientId: number) {

    const ingredient = await findIngredientById(ingredientId);

    return ingredient;
}


// Get All Ingredient Categories
export async function getAllIngredientCategories() {

    const categories = await findAllIngredientCategories();

    return categories;
}


// Create Ingredient
export async function createIngredient(data: AddIngredientData) {

    const category = await findIngredientCategoryById(data.category_id);

    if (!category) {
        return { error: "CATEGORY_NOT_FOUND" };
    }

    const ingredient = await insertIngredient(data);

    if (!ingredient) {
        return { error: "INGREDIENT_EXISTS" };
    }

    return { ingredient: ingredient };
}


// Remove Ingredient
export async function removeIngredient(ingredientId: number) {

    const inUse = await isIngredientInUse(ingredientId);

    if (inUse) {
        return { error: "INGREDIENT_IN_USE" };
    }

    const ingredient = await deleteIngredientById(ingredientId);

    if (!ingredient) {
        return { error: "INGREDIENT_NOT_FOUND" };
    }

    return { ingredient: ingredient };
}