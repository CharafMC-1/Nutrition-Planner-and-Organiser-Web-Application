import { Router } from "express";
import { search, createCustom, removeCustom, addFavourite, removeFavourite } from "./controller.ts";
import { authenticate } from "../../middlewares/auth.ts";

const router = Router();

router.use(authenticate);

router.get("/", search);
router.post("/custom", createCustom);
router.delete("/custom/:id", removeCustom);
router.put("/favourites/:key", addFavourite);
router.delete("/favourites/:key", removeFavourite);

export default router;
