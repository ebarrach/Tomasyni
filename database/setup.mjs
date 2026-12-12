import { readFile } from "node:fs/promises";
import pg from "pg";
import pizzas from "../shared/data/pizzas.json" with { type: "json" };
import snacks from "../shared/data/friterie.json" with { type: "json" };
import ingredients from "../shared/data/ingredients.json" with { type: "json" };

export async function setup(pool) {
  const db = await pool.connect();
  try {
    await db.query("BEGIN");
    await db.query("SELECT pg_advisory_xact_lock(7406137)");
    await db.query(
      "CREATE TABLE IF NOT EXISTS schema_versions (version integer PRIMARY KEY)",
    );
    if (
      !(await db.query("SELECT 1 FROM schema_versions WHERE version=1"))
        .rowCount
    ) {
      await db.query(
        await readFile(
          new URL("./migrations/001_initial.sql", import.meta.url),
          "utf8",
        ),
      );
      await db.query("INSERT INTO schema_versions VALUES (1)");
    }
    for (const [id, name] of Object.entries(ingredients)) {
      await db.query(
        "INSERT INTO catalog_ingredients VALUES ($1,$2) ON CONFLICT DO NOTHING",
        [id, name],
      );
    }
    for (const [category, products] of [
      ["pizza", pizzas],
      ["friterie", [...snacks, { id: 4, name: "Plateau", priceCents: null }]],
    ]) {
      for (const {
        id,
        name,
        priceCents,
        ingredients: recipe = [],
      } of products) {
        const key = String(id);
        await db.query(
          "INSERT INTO catalog_products (id,name,category,price_cents) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING",
          [key, name, category, priceCents],
        );
        for (const [position, ingredient] of recipe.entries()) {
          await db.query(
            "INSERT INTO catalog_recipe VALUES ($1,$2,$3) ON CONFLICT DO NOTHING",
            [key, ingredient, position],
          );
        }
      }
    }
    await db.query("COMMIT");
  } catch (error) {
    await db.query("ROLLBACK");
    throw error;
  } finally {
    db.release();
  }
}

if (process.argv[1]?.endsWith("/setup.mjs")) {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL est requise");
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  try {
    await setup(pool);
  } finally {
    await pool.end();
  }
}
