import "dotenv/config";
import { Pool, types } from "pg";

// DATE columns come back as "YYYY-MM-DD" strings (not JS Dates, which shift with the server's
// time zone) and NUMERIC/DECIMAL columns as numbers (not strings).
types.setTypeParser(1082, (value) => value);
types.setTypeParser(1700, (value) => parseFloat(value));

export const db = new Pool({
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,
  host: process.env.POSTGRES_HOST,
  port: Number(process.env.POSTGRES_PORT),
});