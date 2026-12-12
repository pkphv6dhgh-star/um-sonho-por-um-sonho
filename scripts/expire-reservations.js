const { Pool } = require("pg");

if (!process.env.DATABASE_URL) {
  console.error("[EXPIRAÇÃO] DATABASE_URL não configurada.");
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function expirarReservas() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Cancela grupos de compra (compras_online) pendentes e vencidos
    const grupos = await client.query(`
      UPDATE public.compras_online
      SET status_pagamento = 'cancelado'
      WHERE status_pagamento = 'pendente'
        AND reserva_expira_em <= NOW()
      RETURNING id
    `);

    // 2. Cancela compras individuais ou vinculadas a grupos já cancelados/vencidos
    const compras = await client.query(`
      UPDATE public.compras_cotas
      SET
        status_pagamento = 'cancelado',
        reserva_expira_em = NULL
      WHERE status_pagamento = 'pendente'
        AND (
          reserva_expira_em <= NOW()
          OR grupo_compra_id IN (
            SELECT id FROM public.compras_online WHERE status_pagamento = 'cancelado'
          )
        )
      RETURNING id
    `);

    // 3. Limpa reserva_expira_em de compras em revisão cujo prazo já passou
    await client.query(`
      UPDATE public.compras_cotas
      SET reserva_expira_em = NULL
      WHERE status_pagamento = 'revisao'
        AND reserva_expira_em <= NOW()
    `);

    // 4. Libera TODAS as cotas em raffle_numbers cujo prazo de reserva já venceu
    const cotasLiberadas = await client.query(`
      UPDATE public.raffle_numbers
      SET
        status = 'livre',
        reservado_ate = NULL,
        reserva_expira_em = NULL,
        updated_at = NOW()
      WHERE status = 'reservada'
        AND (
          reserva_expira_em <= NOW()
          OR reservado_ate <= NOW()
          OR (reserva_expira_em IS NULL AND reservado_ate IS NULL)
        )
      RETURNING numero
    `);

    await client.query("COMMIT");

    console.log("[EXPIRAÇÃO] Processo concluído com sucesso.");
    console.log("Grupos cancelados:", grupos.rowCount ?? 0);
    console.log("Registros de cotas cancelados:", compras.rowCount ?? 0);
    console.log("Cotas devolvidas para livre:", cotasLiberadas.rowCount ?? 0);
  } catch (erro) {
    await client.query("ROLLBACK");
    console.error("[EXPIRAÇÃO] Erro ao processar reservas:", erro);
    throw erro;
  } finally {
    client.release();
  }
}

expirarReservas()
  .catch(() => {
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
