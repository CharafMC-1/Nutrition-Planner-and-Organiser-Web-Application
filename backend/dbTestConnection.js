import { db } from "./config/config.ts";

db.query("SELECT NOW()")
  .then(() => console.log("Database connected successfully"))
  .catch((err) => console.error("Database connection failed:", err));
