import { db } from "../../config/config.ts";

import type { AddIngredientData } from "../../dto/IngredientsDTOs/addIngredientRequest.ts";
import type { IngredientQueryData } from "../../dto/IngredientsDTOs/ingredientQueryRequest.ts";


// Get All Ingredients
export async function findAllIngredients(filters: IngredientQueryData) {

    const result = await db.query(
        `SELECT i.*, ic.category_name
         FROM Ingredient i
         INNER JOIN Ingredient_Category ic
            ON i.category_id = ic.category_id
         WHERE ($1::text IS NULL OR i.ingredient_name ILIKE '%' || $1 || '%')
         AND ($2::int IS NULL OR i.category_id = $2)
         ORDER BY i.ingredient_name ASC`,
        [filters.search, filters.category_id]
    );

    return result.rows;
}


// Get Ingredient By ID
export async function findIngredientById(ingredientId: number) {

    const result = await db.query(
        `SELECT i.*, ic.category_name
         FROM Ingredient i
         INNER JOIN Ingredient_Category ic
            ON i.category_id = ic.category_id
         WHERE i.ingredient_id = $1`,
        [ingredientId]
    );

    return result.rows[0];
}


// Get All Ingredient Categories
export async function findAllIngredientCategories() {

    const result = await db.query(
        `SELECT * FROM Ingredient_Category
         ORDER BY category_name ASC`
    );

    return result.rows;
}


// Get Ingredient Category By ID
export async function findIngredientCategoryById(categoryId: number) {

    const result = await db.query(
        `SELECT * FROM Ingredient_Category
         WHERE category_id = $1`,
        [categoryId]
    );

    return result.rows[0];
}


// Insert Ingredient
export async function insertIngredient(data: AddIngredientData) {

    const result = await db.query(
        `INSERT INTO Ingredient (
            ingredient_name,
            category_id,
            calories_per_100g,
            protein_per_100g,
            carbohydrates_per_100g,
            fat_per_100g,
            fiber_per_100g
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (ingredient_name, category_id) DO NOTHING
        RETURNING *`,
        [
            data.ingredient_name,
            data.category_id,
            data.calories_per_100g,
            data.protein_per_100g,
            data.carbohydrates_per_100g,
            data.fat_per_100g,
            data.fiber_per_100g
        ]
    );

    return result.rows[0];
}


// Check If Ingredient Is In Use
export async function isIngredientInUse(ingredientId: number) {

    const result = await db.query(
        `SELECT EXISTS (
            SELECT 1 FROM MadeFrom
            WHERE ingredient_id = $1
         ) AS in_use`,
        [ingredientId]
    );

    return result.rows[0].in_use;
}


// Delete Ingredient
export async function deleteIngredientById(ingredientId: number) {

    const result = await db.query(
        `DELETE FROM Ingredient
         WHERE ingredient_id = $1
         RETURNING ingredient_id`,
        [ingredientId]
    );

    return result.rows[0];
}