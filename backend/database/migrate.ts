// Applies every SQL file in database/migrations (in name order) that has not run yet.
// Safe to run repeatedly: applied files are recorded in the schema_migrations table.
// Usage: npm run migrate   (run after init.sql has created the base schema)
import "dotenv/config";
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { db } from "../config/config.ts";

const dir = fileURLToPath(new URL("./migrations/", import.meta.url));

await db.query(
    `CREATE TABLE IF NOT EXISTS schema_migrations (
        name VARCHAR(255) PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
     )`
);

const applied = new Set(
    (await db.query("SELECT name FROM schema_migrations")).rows.map((r) => r.name)
);

const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();

for (const file of files) {
    if (applied.has(file)) continue;

    const client = await db.connect();
    try {
        await client.query("BEGIN");
        await client.query(await readFile(dir + file, "utf8"));
        await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [file]);
        await client.query("COMMIT");
        console.log(`applied ${file}`);
    } catch (error) {
        await client.query("ROLLBACK");
        console.error(`failed ${file}`, error);
        process.exitCode = 1;
        break;
    } finally {
        client.release();
    }
}

await db.end();
console.log("migrations up to date");
