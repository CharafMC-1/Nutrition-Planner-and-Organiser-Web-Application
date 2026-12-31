import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { errorHandler } from "./middlewares/errorHandler.ts";
//built routes start
import authRoutes from "./modules/authentication/routes.ts";
import UserProfileRoutes from "./modules/UserProfile/routes.ts";
import UserAllergiesRoutes from "./modules/Allergies/routes.ts";
import diseaseRoutes from "./modules/Diseases/routes.ts";
import nutritionGoalRoutes from "./modules/NutritionGoals/routes.ts";
import foodPreferenceRoutes from "./modules/FoodPreferences/routes.ts";
import ingredientsRoutes from "./modules/Ingredients/routes.ts";
import diaryRoutes from "./modules/Diary/routes.ts";
import foodsRoutes from "./modules/Foods/routes.ts";
import waterRoutes from "./modules/Water/routes.ts";
import progressRoutes from "./modules/Progress/routes.ts";

//built routes end
const app = express();

const PORT = process.env.PORT || 3000;

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is missing");
}

// Middlewares
app.use(express.json());
app.use(cookieParser());

app.use(
  cors({
    origin: (process.env.CORS_ORIGIN ?? "http://localhost:5173").split(",").map((o) => o.trim()),
    credentials: true,
  }),
);

// Routes
app.use("/auth", authRoutes);
app.use("/profile", UserProfileRoutes);
app.use("/allergies", UserAllergiesRoutes);
app.use("/diseases", diseaseRoutes);
app.use("/nutrition-goals", nutritionGoalRoutes);
app.use("/diary", diaryRoutes);
app.use("/foods", foodsRoutes);
app.use("/water", waterRoutes);
app.use("/progress", progressRoutes);
app.use("/food-preferences", foodPreferenceRoutes);
app.use("/ingredients", ingredientsRoutes);




// Global Error Handler
app.use(errorHandler);

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
