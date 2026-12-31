import type { Request, Response, NextFunction } from "express";
import { CustomFoodRequest, FoodSearchQuery, FoodKeyParam } from "../../dto/FoodsDTOs/foodRequests.ts";
import { searchFoods, insertCustomFood, findFoodByKey, deleteCustomFood, setFavourite } from "./repository.ts";

export async function search(req: Request, res: Response, next: NextFunction) {
    try {
        const { q, tab } = FoodSearchQuery.parse(req.query);
        res.status(200).json({ foods: await searchFoods(req.userId!, q, tab) });
    } catch (error) {
        next(error);
    }
}

export async function createCustom(req: Request, res: Response, next: NextFunction) {
    try {
        const data = CustomFoodRequest.parse(req.body);
        const id = await insertCustomFood(req.userId!, data);
        res.status(201).json({ food: await findFoodByKey(req.userId!, "c" + id) });
    } catch (error) {
        next(error);
    }
}

export async function removeCustom(req: Request, res: Response, next: NextFunction) {
    try {
        const { key } = FoodKeyParam.parse({ key: "c" + req.params.id });
        const removed = await deleteCustomFood(req.userId!, Number(key.slice(1)));
        if (!removed) return res.status(404).json({ message: "Food not found" });
        res.status(200).json({ message: "Food removed" });
    } catch (error) {
        next(error);
    }
}

async function changeFavourite(req: Request, res: Response, next: NextFunction, on: boolean) {
    try {
        const { key } = FoodKeyParam.parse(req.params);
        // Only foods this user can see can be favourited (catalogue foods, or their own custom foods)
        if (!(await findFoodByKey(req.userId!, key))) return res.status(404).json({ message: "Food not found" });

        await setFavourite(req.userId!, key, on);
        res.status(200).json({ favourite: on });
    } catch (error) {
        next(error);
    }
}

export const addFavourite = (req: Request, res: Response, next: NextFunction) => changeFavourite(req, res, next, true);
export const removeFavourite = (req: Request, res: Response, next: NextFunction) => changeFavourite(req, res, next, false);
