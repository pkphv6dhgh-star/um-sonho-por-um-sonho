import { Pool } from "pg";

const globalForPg = globalThis as unknown as {
  pgPool: Pool | undefined;
};

const connectionString = process.env.DATABASE_URL;
const isLocalDatabase =
  !connectionString ||
  connectionString.includes("localhost") ||
  connectionString.includes("127.0.0.1");

export const pool =
  globalForPg.pgPool ??
  new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 15000,
    connectionTimeoutMillis: 10000,
    keepAlive: true,
    ...(!isLocalDatabase && process.env.DATABASE_SSL !== "false"
      ? { ssl: { rejectUnauthorized: false } }
      : {}),
  });

if (!globalForPg.pgPool) {
  console.log("[PostgreSQL] Testando conexão...");

  pool
    .query("SELECT 1")
    .then(() => {
      console.log("[PostgreSQL] Conexão estabelecida com sucesso!");
    })
    .catch((error) => {
      console.error("[PostgreSQL] Falha na conexão:", {
        message: error.message,
        code: error.code,
        detail: error.detail,
      });
    });

  pool.on("error", (error) => {
    console.error("[PostgreSQL] Erro inesperado no pool:", error.message);
  });
}

globalForPg.pgPool = pool;