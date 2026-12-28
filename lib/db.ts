import "server-only";
import { Pool } from "pg";

declare global {
  // Reuse the pool during local development hot reloads.
  // eslint-disable-next-line no-var
  var ertocPgPool: Pool | undefined;
}

function createPool() {
  const host = process.env.DB_HOST;
  const database = process.env.DB_NAME;
  const user = process.env.DB_USER;
  const password = process.env.DB_PASSWORD;
  if (!host || !database || !user || !password) return null;

  const port = Number(process.env.DB_PORT || 5432);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("DB_PORT must be a valid TCP port.");
  }

  return new Pool({
    host,
    port,
    database,
    user,
    password,
    max: 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: true } : undefined,
    application_name: "ertoc-learning-portal",
  });
}

export function getPool(): Pool | null {
  if (!globalThis.ertocPgPool) globalThis.ertocPgPool = createPool() ?? undefined;
  return globalThis.ertocPgPool ?? null;
}
