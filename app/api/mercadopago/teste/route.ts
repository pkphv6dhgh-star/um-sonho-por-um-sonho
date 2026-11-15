
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { MercadoPagoConfig, Preference } from "mercadopago";

export async function POST(request: Request) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;

    const webhookUrl =
        process.env.MERCADOPAGO_WEBHOOK_URL ||
        "";

    const siteUrl =
        process.env.MERCADOPAGO_SITE_URL ||
        "";

    if (!supabaseUrl || !serviceRoleKey || !accessToken) {
        return NextResponse.json(
            { erro: "Configuração do servidor incompleta." },
            { status: 500 }
        );
    }

    try {
        const dados = await request.json();

        const numeroTexto = String(dados.numero ?? "");
        const nome = String(dados.nome ?? "").trim();
        const telefone = String(dados.telefone ?? "").trim();
        const email = String(dados.email ?? "").trim();

        if (!/^\d{4}$/.test(numeroTexto)) {
            return NextResponse.json(
                { erro: "Número da cota inválido." },
                { status: 400 }
            );
        }

        if (
            nome.length < 2 ||
            nome.length > 120 ||
            telefone.length < 8 ||
            telefone.length > 25 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
            email.length > 254
        ) {
            return NextResponse.json(
                { erro: "Confira o nome, telefone e e-mail informados." },
                { status: 400 }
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

        // Reserva a cota e registra participante e compra.
        const { data: compras, error: erroCompra } =
            await supabase.rpc("criar_compra_cota", {
                p_numero: Number(numeroTexto),
                p_nome: nome,
                p_telefone: telefone,
                p_email: email,
            });

        if (erroCompra) {
            console.error("Erro ao registrar compra:", erroCompra);

            return NextResponse.json(
                { erro: "Não foi possível registrar a compra." },
                { status: 500 }
            );
        }

        const compra = Array.isArray(compras)
            ? compras[0]
            : compras;

        if (!compra?.sucesso || !compra?.compra_id) {
            return NextResponse.json(
                {
                    erro:
                        compra?.mensagem ||
                        "A cota não está disponível.",
                },
                { status: 409 }
            );
        }

        const clienteMP = new MercadoPagoConfig({
            accessToken,
        });

        const preferencia = new Preference(clienteMP);

        const resultado = await preferencia.create({
            body: {
                items: [
                    {
                        id: numeroTexto,
                        title: `Cota ${numeroTexto} - Um Sonho por um Sonho`,
                        quantity: 1,
                        unit_price: 45,
                        currency_id: "BRL",
                    },
                ],

                external_reference: compra.compra_id,

                metadata: {
                    compra_id: compra.compra_id,
                    numero_cota: numeroTexto,
                },

                notification_url: webhookUrl,

                back_urls: {
                    success: siteUrl,
                    pending: siteUrl,
                    failure: siteUrl,
                },

                auto_return: "approved",
            },
        });

        if (!resultado.id) {
            throw new Error(
                "O Mercado Pago não retornou o ID da preferência."
            );
        }

        const { error: erroAtualizacao } = await supabase
            .from("compras_cotas")
            .update({
                mercado_pago_preference_id: String(resultado.id),
            })
            .eq("id", compra.compra_id);

        if (erroAtualizacao) {
            console.error(
                "Erro ao salvar a preferência:",
                erroAtualizacao
            );

            return NextResponse.json(
                {
                    erro:
                        "Checkout criado, mas não foi possível registrar a preferência. Não tente pagar novamente sem conferir a compra.",
                },
                { status: 500 }
            );
        }

        const checkoutUrl =
            resultado.sandbox_init_point ||
            resultado.init_point;

        if (!checkoutUrl) {
            return NextResponse.json(
                {
                    erro:
                        "A preferência foi criada, mas não há URL de checkout disponível.",
                },
                { status: 502 }
            );
        }

        return NextResponse.json({
            mensagem: "Compra registrada e checkout criado.",
            compraId: compra.compra_id,
            numero: numeroTexto,
            preferenceId: resultado.id,
            checkoutUrl,
        });

    } catch (erro) {
        console.error("Erro ao iniciar checkout:", erro);

        return NextResponse.json(
            {
                erro:
                    "Não foi possível iniciar o checkout. A reserva pode continuar ativa por até 15 minutos.",
            },
            { status: 502 }
        );
    }
}
