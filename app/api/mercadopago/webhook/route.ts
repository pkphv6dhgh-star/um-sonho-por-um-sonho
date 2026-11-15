
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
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

export async function POST(request: Request) {
    console.log("[WEBHOOK] Notificação recebida.");

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    const webhookSecret = process.env.MP_WEBHOOK_SECRET;

    if (!supabaseUrl || !serviceRoleKey || !accessToken || !webhookSecret) {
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
            console.log("[WEBHOOK] Evento ignorado.");
            return NextResponse.json({ recebido: true });
        }

        const paymentId = String(
            corpo?.data?.id ??
            url.searchParams.get("data.id") ??
            url.searchParams.get("id") ??
            ""
        );

        console.log("[WEBHOOK] ID do pagamento:", paymentId);

        if (!/^\d+$/.test(paymentId)) {
            console.error("[WEBHOOK] ID inválido.");

            return NextResponse.json(
                { erro: "Identificador de pagamento inválido." },
                { status: 400 }
            );
        }

        const assinaturaValida = validarAssinatura(
            request,
            paymentId,
            webhookSecret
        );

        console.log("[WEBHOOK] Assinatura válida:", assinaturaValida);

        if (!assinaturaValida) {
            return NextResponse.json(
                { erro: "Assinatura inválida." },
                { status: 401 }
            );
        }

        console.log("[WEBHOOK] Consultando pagamento no Mercado Pago.");

        const clienteMP = new MercadoPagoConfig({ accessToken });
        const pagamentos = new Payment(clienteMP);

        let pagamento;

        try {
            pagamento = await pagamentos.get({ id: paymentId });
        } catch (erro) {
            console.error(
                "[WEBHOOK] Falha ao consultar pagamento no Mercado Pago:",
                erro
            );

            return NextResponse.json(
                { erro: "Pagamento não encontrado ou indisponível na API." },
                { status: 404 }
            );
        }

        console.log("[WEBHOOK] Status do pagamento:", pagamento.status);

        if (pagamento.status !== "approved") {
            return NextResponse.json({
                recebido: true,
                status: pagamento.status ?? "desconhecido",
            });
        }

        const compraId = String(pagamento.external_reference ?? "");

        console.log("[WEBHOOK] Referência da compra:", compraId);

        if (
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(compraId)
        ) {
            console.error("[WEBHOOK] Referência de compra inválida.");

            return NextResponse.json(
                { erro: "Referência de compra inválida." },
                { status: 400 }
            );
        }

        const valor = Number(pagamento.transaction_amount);
        const moeda = pagamento.currency_id;

        console.log("[WEBHOOK] Valor:", valor, "Moeda:", moeda);

        if (valor !== 45 || moeda !== "BRL") {
            console.error("[WEBHOOK] Valor ou moeda divergente.");

            return NextResponse.json(
                { erro: "Valor ou moeda do pagamento inválidos." },
                { status: 409 }
            );
        }

        const supabase = createClient(
            supabaseUrl,
            serviceRoleKey,
            {
                auth: {
                    persistSession: false,
                    autoRefreshToken: false,
                },
            }
        );

        console.log("[WEBHOOK] Consultando compra no Supabase.");

        const { data: compra, error: erroConsulta } = await supabase
            .from("compras_cotas")
            .select("id, numero_cota, status_pagamento")
            .eq("id", compraId)
            .maybeSingle();

        if (erroConsulta) {
            console.error("[WEBHOOK] Erro na consulta:", erroConsulta);

            return NextResponse.json(
                { erro: "Não foi possível consultar a compra." },
                { status: 500 }
            );
        }

        if (!compra) {
            console.error("[WEBHOOK] Compra não encontrada:", compraId);

            return NextResponse.json(
                { erro: "Compra não encontrada." },
                { status: 404 }
            );
        }

        console.log(
            "[WEBHOOK] Compra encontrada. Cota:",
            compra.numero_cota,
            "Status:",
            compra.status_pagamento
        );

        console.log("[WEBHOOK] Chamando função SQL.");

        const { data: resultado, error: erroConfirmacao } =
            await supabase.rpc("confirmar_pagamento_cota", {
                p_compra_id: compra.id,
                p_payment_id: paymentId,
                p_valor: valor,
                p_moeda: moeda,
            });

        if (erroConfirmacao) {
            console.error("[WEBHOOK] Erro na função SQL:", erroConfirmacao);

            return NextResponse.json(
                { erro: "Falha na confirmação da compra." },
                { status: 500 }
            );
        }

        console.log("[WEBHOOK] Confirmação concluída:", resultado);

        return NextResponse.json({
            recebido: true,
            mensagem: resultado?.ja_processado
                ? "Pagamento já confirmado anteriormente."
                : "Pagamento confirmado e cota atualizada.",
            numero: resultado?.numero ?? compra.numero_cota,
        });

    } catch (erro) {
        console.error("[WEBHOOK] Erro inesperado:", erro);

        return NextResponse.json(
            { erro: "Erro ao processar a notificação." },
            { status: 500 }
        );
    }
}
