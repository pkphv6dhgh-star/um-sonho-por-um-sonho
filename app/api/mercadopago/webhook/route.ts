
import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import type { PoolClient } from "pg";
import { MercadoPagoConfig, Payment } from "mercadopago";
import { createHmac, timingSafeEqual } from "node:crypto";

function validarAssinatura(
  request: Request,
  paymentId: string,
  segredo: string
): boolean {
  const assinatura = request.headers.get("x-signature");
  const requestId = request.headers.get("x-request-id");

  if (!assinatura || !requestId) return false;

  const partes = Object.fromEntries(
    assinatura.split(",").map((parte) => {
      const [chave, ...valor] = parte.trim().split("=");
      return [chave, valor.join("=")];
    })
  );

  const timestamp = partes.ts;
  const v1 = partes.v1;

  if (!timestamp || !v1 || !/^[a-fA-F0-9]+$/.test(v1)) {
    return false;
  }

  const manifesto =
    `id:${paymentId.toLowerCase()};request-id:${requestId};ts:${timestamp};`;

  const assinaturaEsperada = createHmac("sha256", segredo)
    .update(manifesto)
    .digest("hex");

  try {
    const recebido = Buffer.from(v1, "hex");
    const esperado = Buffer.from(assinaturaEsperada, "hex");

    return (
      recebido.length === esperado.length &&
      timingSafeEqual(recebido, esperado)
    );
  } catch {
    return false;
  }
}

async function marcarGrupoEmRevisao(
  client: PoolClient,
  compraId: string,
  paymentId: string
) {
  await client.query(
    `
      UPDATE public.compras_online
      SET
        status_pagamento = 'revisao',
        mercado_pago_payment_id = $1
      WHERE id = $2
        AND status_pagamento <> 'pago'
    `,
    [paymentId, compraId]
  );

  await client.query(
    `
      UPDATE public.compras_cotas
      SET status_pagamento = 'revisao'
      WHERE grupo_compra_id = $1
        AND status_pagamento IN ('pendente', 'cancelado')
    `,
    [compraId]
  );
}

async function marcarCompraIndividualEmRevisao(
  client: PoolClient,
  compraId: string,
  paymentId: string
) {
  await client.query(
    `
      UPDATE public.compras_cotas
      SET
        status_pagamento = 'revisao',
        mercado_pago_payment_id = $1
      WHERE id = $2
        AND status_pagamento IN ('pendente', 'cancelado')
    `,
    [paymentId, compraId]
  );
}

export async function POST(request: Request) {
  console.log("[WEBHOOK] Notificação recebida.");

  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
  const webhookSecret = process.env.MP_WEBHOOK_SECRET;

  if (!accessToken || !webhookSecret) {
    console.error("[WEBHOOK] Configuração incompleta.");

    return NextResponse.json(
      { erro: "Configuração do servidor incompleta." },
      { status: 500 }
    );
  }

  try {
    const url = new URL(request.url);
    const corpo = await request.json().catch(() => ({}));

    const tipo = String(
      corpo?.type ??
      corpo?.topic ??
      url.searchParams.get("type") ??
      ""
    );

    console.log("[WEBHOOK] Tipo recebido:", tipo);

    if (tipo !== "payment") {
      return NextResponse.json({ recebido: true });
    }

    const paymentId = String(
      corpo?.data?.id ??
      url.searchParams.get("data.id") ??
      url.searchParams.get("id") ??
      ""
    );

    if (!/^\d+$/.test(paymentId)) {
      return NextResponse.json(
        { erro: "Identificador de pagamento inválido." },
        { status: 400 }
      );
    }

    if (!validarAssinatura(request, paymentId, webhookSecret)) {
      console.error("[WEBHOOK] Assinatura inválida.");

      return NextResponse.json(
        { erro: "Assinatura inválida." },
        { status: 401 }
      );
    }

    const clienteMP = new MercadoPagoConfig({ accessToken });
    const pagamentos = new Payment(clienteMP);

    let pagamento;

    try {
      pagamento = await pagamentos.get({ id: paymentId });
    } catch (erro) {
      console.error("[WEBHOOK] Falha ao consultar pagamento:", erro);

      return NextResponse.json(
        { erro: "Não foi possível consultar o pagamento na API." },
        { status: 502 }
      );
    }

    console.log("[WEBHOOK] Status:", pagamento.status);

    if (pagamento.status !== "approved") {
      return NextResponse.json({
        recebido: true,
        status: pagamento.status ?? "desconhecido",
      });
    }

    const compraId = String(pagamento.external_reference ?? "");

    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        compraId
      )
    ) {
      return NextResponse.json(
        { erro: "Referência de compra inválida." },
        { status: 400 }
      );
    }

    const valor = Number(pagamento.transaction_amount);
    const moeda = pagamento.currency_id;

    if (!Number.isFinite(valor) || moeda !== "BRL") {
      return NextResponse.json(
        { erro: "Valor ou moeda do pagamento inválidos." },
        { status: 409 }
      );
    }

    const valorCentavos = Math.round(valor * 100);
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      // Verifica primeiro se a referência pertence a uma compra agrupada.
      const resultadoLote = await client.query<{
        id: string;
        status_pagamento: string;
        total_centavos: number;
        mercado_pago_payment_id: string | null;
        reserva_valida: boolean;
      }>(
        `
          SELECT
            id,
            status_pagamento,
            total_centavos,
            mercado_pago_payment_id,
            reserva_expira_em > NOW() AS reserva_valida
          FROM public.compras_online
          WHERE id = $1
          FOR UPDATE
        `,
        [compraId]
      );

      const compraLote = resultadoLote.rows[0];

      if (compraLote) {
        if (
          !Number.isInteger(compraLote.total_centavos) ||
          valorCentavos !== compraLote.total_centavos
        ) {
          await client.query("ROLLBACK");

          return NextResponse.json(
            { erro: "Valor do pagamento agrupado inválido." },
            { status: 409 }
          );
        }

        // Protege contra notificações repetidas.
        if (
          compraLote.status_pagamento === "pago" ||
          compraLote.status_pagamento === "revisao"
        ) {
          if (compraLote.mercado_pago_payment_id === paymentId) {
            await client.query("ROLLBACK");

            return NextResponse.json({
              recebido: true,
              mensagem: "Pagamento agrupado já registrado.",
              ja_processado: true,
              status: compraLote.status_pagamento,
            });
          }

          await client.query("ROLLBACK");

          return NextResponse.json(
            { erro: "Esta compra já possui outro pagamento registrado." },
            { status: 409 }
          );
        }

        if (
          compraLote.status_pagamento !== "pendente" &&
          compraLote.status_pagamento !== "cancelado"
        ) {
          await client.query("ROLLBACK");

          return NextResponse.json(
            { erro: "Status da compra agrupada não permite confirmação." },
            { status: 409 }
          );
        }

        const quantidadeEsperada = compraLote.total_centavos / 4500;

        if (
          !Number.isInteger(quantidadeEsperada) ||
          quantidadeEsperada < 1
        ) {
          await client.query("ROLLBACK");

          return NextResponse.json(
            { erro: "Valor total da compra agrupada inválido." },
            { status: 409 }
          );
        }

        const resultadoCotas = await client.query<{
          numero_cota: number;
          status_pagamento: string;
          reserva_valida: boolean;
          status_numero: string;
          reserva_numero_valida: boolean;
        }>(
          `
            SELECT
              cc.numero_cota,
              cc.status_pagamento,
              cc.reserva_expira_em > NOW() AS reserva_valida,
              r.status AS status_numero,
              r.reserva_expira_em > NOW() AS reserva_numero_valida
            FROM public.compras_cotas cc
            INNER JOIN public.raffle_numbers r
              ON r.numero = cc.numero_cota
            WHERE cc.grupo_compra_id = $1
            ORDER BY cc.numero_cota
            FOR UPDATE OF cc, r
          `,
          [compraId]
        );

        const cotasValidas =
          compraLote.status_pagamento === "pendente" &&
          compraLote.reserva_valida &&
          resultadoCotas.rows.length === quantidadeEsperada &&
          resultadoCotas.rows.every(
            (cota) =>
              cota.status_pagamento === "pendente" &&
              cota.reserva_valida &&
              cota.status_numero === "reservada" &&
              cota.reserva_numero_valida
          );

        if (!cotasValidas) {
          await marcarGrupoEmRevisao(client, compraId, paymentId);
          await client.query("COMMIT");

          console.warn(
            "[WEBHOOK] Compra agrupada encaminhada para revisão:",
            compraId
          );

          return NextResponse.json({
            recebido: true,
            status: "revisao",
            mensagem:
              "Pagamento aprovado, mas a reserva expirou ou uma ou mais cotas estão indisponíveis. Compra encaminhada para análise.",
          });
        }

        await client.query(
          `
            UPDATE public.compras_online
            SET
              status_pagamento = 'pago',
              mercado_pago_payment_id = $1
            WHERE id = $2
          `,
          [paymentId, compraId]
        );

        await client.query(
          `
            UPDATE public.compras_cotas
            SET
              status_pagamento = 'pago',
              reserva_expira_em = NULL
            WHERE grupo_compra_id = $1
          `,
          [compraId]
        );

        await client.query(
          `
            UPDATE public.raffle_numbers
            SET
              status = 'paga',
              reservado_ate = NULL,
              reserva_expira_em = NULL,
              updated_at = NOW()
            WHERE numero = ANY($1::integer[])
          `,
          [resultadoCotas.rows.map((cota) => cota.numero_cota)]
        );

        await client.query("COMMIT");

        console.log("[WEBHOOK] Compra agrupada confirmada:", compraId);

        return NextResponse.json({
          recebido: true,
          mensagem: "Pagamento confirmado e todas as cotas atualizadas.",
          quantidade: resultadoCotas.rows.length,
          total_centavos: compraLote.total_centavos,
        });
      }

      // Se não existe grupo, procura uma compra individual.
      const resultadoCompra = await client.query<{
        id: string;
        numero_cota: number;
        status_pagamento: string;
        valor_centavos: number;
        mercado_pago_payment_id: string | null;
        reserva_valida: boolean;
        status_numero: string;
        reserva_numero_valida: boolean;
      }>(
        `
          SELECT
            cc.id,
            cc.numero_cota,
            cc.status_pagamento,
            cc.valor_centavos,
            cc.mercado_pago_payment_id,
            cc.reserva_expira_em > NOW() AS reserva_valida,
            r.status AS status_numero,
            r.reserva_expira_em > NOW() AS reserva_numero_valida
          FROM public.compras_cotas cc
          INNER JOIN public.raffle_numbers r
            ON r.numero = cc.numero_cota
          WHERE cc.id = $1
          FOR UPDATE OF cc, r
        `,
        [compraId]
      );

      const compra = resultadoCompra.rows[0];

      if (!compra) {
        await client.query("ROLLBACK");

        return NextResponse.json(
          { erro: "Compra não encontrada." },
          { status: 404 }
        );
      }

      if (
        valorCentavos !== compra.valor_centavos ||
        compra.valor_centavos !== 4500
      ) {
        await client.query("ROLLBACK");

        return NextResponse.json(
          { erro: "Valor do pagamento individual inválido." },
          { status: 409 }
        );
      }

      // Protege contra notificações repetidas.
      if (
        compra.status_pagamento === "pago" ||
        compra.status_pagamento === "revisao"
      ) {
        if (compra.mercado_pago_payment_id === paymentId) {
          await client.query("ROLLBACK");

          return NextResponse.json({
            recebido: true,
            mensagem: "Pagamento individual já registrado.",
            ja_processado: true,
            status: compra.status_pagamento,
            numero: compra.numero_cota,
          });
        }

        await client.query("ROLLBACK");

        return NextResponse.json(
          { erro: "Esta compra já possui outro pagamento registrado." },
          { status: 409 }
        );
      }

      if (
        compra.status_pagamento !== "pendente" &&
        compra.status_pagamento !== "cancelado"
      ) {
        await client.query("ROLLBACK");

        return NextResponse.json(
          { erro: "Status da compra individual não permite confirmação." },
          { status: 409 }
        );
      }

      const reservaValida =
        compra.status_pagamento === "pendente" &&
        compra.reserva_valida &&
        compra.status_numero === "reservada" &&
        compra.reserva_numero_valida;

      if (!reservaValida) {
        await marcarCompraIndividualEmRevisao(
          client,
          compraId,
          paymentId
        );

        await client.query("COMMIT");

        console.warn(
          "[WEBHOOK] Compra individual encaminhada para revisão:",
          compraId
        );

        return NextResponse.json({
          recebido: true,
          status: "revisao",
          mensagem:
            "Pagamento aprovado, mas a reserva expirou ou a cota está indisponível. Compra encaminhada para análise.",
          numero: compra.numero_cota,
        });
      }

      await client.query(
        `
          UPDATE public.compras_cotas
          SET
            status_pagamento = 'pago',
            mercado_pago_payment_id = $1,
            reserva_expira_em = NULL
          WHERE id = $2
        `,
        [paymentId, compraId]
      );

      await client.query(
        `
          UPDATE public.raffle_numbers
          SET
            status = 'paga',
            reservado_ate = NULL,
            reserva_expira_em = NULL,
            updated_at = NOW()
          WHERE numero = $1
        `,
        [compra.numero_cota]
      );

      await client.query("COMMIT");

      console.log("[WEBHOOK] Compra individual confirmada:", compraId);

      return NextResponse.json({
        recebido: true,
        mensagem: "Pagamento confirmado e cota atualizada.",
        numero: compra.numero_cota,
      });
    } catch (erro) {
      await client.query("ROLLBACK");
      throw erro;
    } finally {
      client.release();
    }
  } catch (erro) {
    console.error("[WEBHOOK] Erro inesperado:", erro);

    return NextResponse.json(
      { erro: "Erro ao processar a notificação." },
      { status: 500 }
    );
  }
}
