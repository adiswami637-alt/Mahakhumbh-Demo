import path from "node:path";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { pool, db } from "./index";

async function main() {
  await migrate(db, { migrationsFolder: path.resolve(process.cwd(), "drizzle") });
  await pool.end();
  console.log("Database migrations completed");
}

main().catch(async error => {
  console.error("Database migration failed", error);
  await pool.end();
  process.exit(1);
});
