import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";
import { serverConfig } from "@/lib/config";

// Neon serverless HTTP client - zero connection pool overhead, ultra-fast cold starts
// Safe fallback for build time when DATABASE_URL is not yet connected
const connectionString = serverConfig.databaseUrl || "postgres://dummy:dummy@localhost:5432/dummy";
const sql = neon(connectionString);

export const db = drizzle(sql, { schema });
