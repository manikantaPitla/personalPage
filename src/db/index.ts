import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";
import { envConfig } from "@/lib/envConfig";

const connectionString = envConfig.database.url;
const sql = neon(connectionString);

export const db = drizzle(sql, { schema });
