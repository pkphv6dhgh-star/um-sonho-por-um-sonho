import { Pool } from "pg";

// Mantém um único pool de conexões compartilhado.
const globalForPg = globalThis as unknown as {
  pgPool: Pool | undefined;
};

export const pool =
  globalForPg.pgPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });

// Testa a conexão apenas quando um novo pool é criado.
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