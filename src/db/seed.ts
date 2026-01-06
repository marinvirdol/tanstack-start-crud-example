import "dotenv/config";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { reset, seed } from "drizzle-seed";
import * as schema from "./schema";

async function main() {
  const sqlite = new Database(process.env.DB_FILE_NAME!);
  const db = drizzle(sqlite);

  console.log("Seeding database...");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await reset(db as any, schema);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await seed(db as any, schema, { count: 10 });

  console.log("Database seeded successfully!");

  sqlite.close();
}

main().catch(console.error);
