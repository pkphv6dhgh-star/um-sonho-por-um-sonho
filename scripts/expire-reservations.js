
const { loadEnvConfig } = require("@next/env");
const { Pool } = require("pg");

// Carrega as variáveis do .env.local.
loadEnvConfig(process.cwd());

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

        let gruposExpirados = 0;
        let comprasIndividuaisExpiradas = 0;
        let cotasLiberadas = 0;
        let cotasRevisaoLiberadas = 0;

        // 1. Localiza compras em lote com reserva vencida.
        const grupos = await client.query(`
      SELECT id
      FROM public.compras_online
      WHERE status_pagamento = 'pendente'
        AND reserva_expira_em <= NOW()
      ORDER BY reserva_expira_em
      FOR UPDATE SKIP LOCKED
    `);

        for (const grupo of grupos.rows) {
            const cotas = await client.query(
                `
                    SELECT numero_cota, reserva_expira_em
                    FROM public.compras_cotas
                    WHERE grupo_compra_id = $1
                    AND status_pagamento = 'pendente'
                    ORDER BY numero_cota
                    FOR UPDATE
                    `,
                [grupo.id]
            );

            const reservas = cotas.rows;

            await client.query(
                `
          UPDATE public.compras_cotas
          SET
            status_pagamento = 'cancelado',
            reserva_expira_em = NULL
          WHERE grupo_compra_id = $1
            AND status_pagamento = 'pendente'
        `,
                [grupo.id]
            );

            for (const cota of reservas) {
                if (!cota.reserva_expira_em) continue;

                const liberada = await client.query(
                    `
      UPDATE public.raffle_numbers
      SET
        status = 'livre',
        reservado_ate = NULL,
        reserva_expira_em = NULL,
        updated_at = NOW()
      WHERE numero = $1
        AND status = 'reservada'
        AND reserva_expira_em = $2
        AND reserva_expira_em <= NOW()
      RETURNING numero
    `,
                    [cota.numero_cota, cota.reserva_expira_em]
                );

                cotasLiberadas += liberada.rowCount ?? 0;
            }

            await client.query(
                `
          UPDATE public.compras_online
          SET status_pagamento = 'cancelado'
          WHERE id = $1
            AND status_pagamento = 'pendente'
        `,
                [grupo.id]
            );

            gruposExpirados++;
        }

        // 2. Localiza compras individuais vencidas que não pertencem a grupos.
        const individuais = await client.query(`
          SELECT id, numero_cota, reserva_expira_em
            FROM public.compras_cotas
            WHERE grupo_compra_id IS NULL
            AND status_pagamento = 'pendente'
            AND reserva_expira_em <= NOW()
            ORDER BY reserva_expira_em
            FOR UPDATE SKIP LOCKED
                `);

        for (const compra of individuais.rows) {
            await client.query(
                `
          UPDATE public.compras_cotas
          SET
            status_pagamento = 'cancelado',
            reserva_expira_em = NULL
          WHERE id = $1
            AND status_pagamento = 'pendente'
        `,
                [compra.id]
            );

            const liberada = await client.query(
                `
          UPDATE public.raffle_numbers
          SET
            status = 'livre',
            reservado_ate = NULL,
            reserva_expira_em = NULL,
            updated_at = NOW()
            WHERE numero = $1
            AND status = 'reservada'
            AND reserva_expira_em = $2
            AND reserva_expira_em <= NOW()
                    RETURNING numero
        `,
                [compra.numero_cota, compra.reserva_expira_em]
            );

            cotasLiberadas += liberada.rowCount ?? 0;
            comprasIndividuaisExpiradas++;
        }



        // 3. Libera cotas vencidas de compras que precisam de análise.
        // Confere também se a data da reserva continua sendo a mesma.
        // Isso protege reservas posteriores feitas por outros compradores.
        const liberadasRevisao = await client.query(`
      UPDATE public.raffle_numbers AS r
      SET
        status = 'livre',
        reservado_ate = NULL,
        reserva_expira_em = NULL,
        updated_at = NOW()
      WHERE r.status = 'reservada'
        AND r.reserva_expira_em <= NOW()
        AND EXISTS (
          SELECT 1
          FROM public.compras_cotas cc
          LEFT JOIN public.compras_online co
            ON co.id = cc.grupo_compra_id
          WHERE cc.numero_cota = r.numero
            AND cc.status_pagamento = 'revisao'
            AND cc.reserva_expira_em = r.reserva_expira_em
            AND (
              cc.grupo_compra_id IS NULL
              OR co.status_pagamento = 'revisao'
            )
        )
      RETURNING r.numero
    `);

        cotasRevisaoLiberadas = liberadasRevisao.rowCount ?? 0;

        // Preserva o status "revisao", limpando apenas reservas vencidas.
        await client.query(`
      UPDATE public.compras_cotas cc
      SET reserva_expira_em = NULL
      WHERE cc.status_pagamento = 'revisao'
        AND cc.reserva_expira_em <= NOW()
        AND (
          cc.grupo_compra_id IS NULL
          OR EXISTS (
            SELECT 1
            FROM public.compras_online co
            WHERE co.id = cc.grupo_compra_id
              AND co.status_pagamento = 'revisao'
          )
        )
    `);



        await client.query("COMMIT");

        console.log("[EXPIRAÇÃO] Processo concluído.");
        console.log("Grupos expirados:", gruposExpirados);
        console.log("Compras individuais expiradas:", comprasIndividuaisExpiradas);
        console.log("Cotas liberadas:", cotasLiberadas);
        console.log("Cotas de compras em revisão liberadas:", cotasRevisaoLiberadas);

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
