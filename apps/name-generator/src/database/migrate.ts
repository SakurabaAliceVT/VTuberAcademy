import { migrate } from "drizzle-orm/node-postgres/migrator";
import { fileURLToPath } from "node:url";
import { createGeneratorDatabase } from "./connection.js";

const database = createGeneratorDatabase();
try {
  await migrate(database.db, { migrationsFolder: fileURLToPath(new URL("../../drizzle/", import.meta.url)) });
} finally {
  await database.close();
}
