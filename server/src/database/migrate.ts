import { migrate } from "drizzle-orm/node-postgres/migrator";
import { fileURLToPath } from "node:url";
import { createAcademyDatabase } from "./connection.js";

const database = createAcademyDatabase();
try {
  await migrate(database.db, { migrationsFolder: fileURLToPath(new URL("../../drizzle/", import.meta.url)) });
} finally {
  await database.close();
}
