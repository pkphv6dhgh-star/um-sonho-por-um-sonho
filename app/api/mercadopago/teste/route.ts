
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { MercadoPagoConfig, Preference } from "mercadopago";

export async function POST(request: Request) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;

    const webhookUrl = process.env.MERCADOPAGO_WEBHOOK_URL || "";
    const siteUrl = process.env.MERCADOPAGO_SITE_URL || "";

    if (!supabaseUrl || !serviceRoleKey || !accessToken) {
        return NextResponse.json(
            { erro: "Configuração do servidor incompleta." },
            { status: 500 }
        );
    }

    try {
        const dados = await request.json();

        const nome = String(dados.nome ?? "").trim();
        const telefone = String(dados.telefone ?? "").trim();
        const email = String(dados.email ?? "").trim();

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

        // Identifica se a solicitação é individual ou em lote.
        const compraEmLote = Array.isArray(dados.numeros);

        let numeros: number[];

        if (compraEmLote) {
            if (
                dados.numeros.length < 1 ||
                dados.numeros.length > 1000
            ) {
                return NextResponse.json(
                    { erro: "Seleção de cotas inválida." },
                    { status: 400 }
                );
            }

            const numerosValidos = dados.numeros.every(
                (numero: unknown) =>
                    (typeof numero === "number" ||
                        (typeof numero === "string" &&
                            /^\d{1,4}$/.test(numero))) &&
                    Number.isInteger(Number(numero)) &&
                    Number(numero) >= 1 &&
                    Number(numero) <= 1000
            );

            if (!numerosValidos) {
                return NextResponse.json(
                    { erro: "Existe número de cota inválido." },
                    { status: 400 }
                );
            }

            numeros = dados.numeros.map(Number);

            if (new Set(numeros).size !== numeros.length) {
                return NextResponse.json(
                    { erro: "Existem números repetidos na seleção." },
                    { status: 400 }
                );
            }
        } else {
            const numeroTexto = String(dados.numero ?? "");

            if (!/^\d{4}$/.test(numeroTexto)) {
                return NextResponse.json(
                    { erro: "Número da cota inválido." },
                    { status: 400 }
                );
            }

            numeros = [Number(numeroTexto)];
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

        let compra: any;

        if (compraEmLote) {
            // Reserva todas as cotas e cria um único grupo de compra.
            const { data, error } = await supabase.rpc(
                "criar_compra_cotas_lote",
                {
                    p_numeros: numeros,
                    p_nome: nome,
                    p_telefone: telefone,
                    p_email: email,
                }
            );

            if (error) {
                console.error("Erro ao registrar compra em lote:", error);

                return NextResponse.json(
                    { erro: "Não foi possível registrar a compra." },
                    { status: 500 }
                );
            }

            compra = Array.isArray(data) ? data[0] : data;
        } else {
            // Mantém o fluxo antigo de compra individual.
            const { data, error } = await supabase.rpc(
                "criar_compra_cota",
                {
                    p_numero: numeros[0],
                    p_nome: nome,
                    p_telefone: telefone,
                    p_email: email,
                }
            );

            if (error) {
                console.error("Erro ao registrar compra individual:", error);

                return NextResponse.json(
                    { erro: "Não foi possível registrar a compra." },
                    { status: 500 }
                );
            }

            compra = Array.isArray(data) ? data[0] : data;
        }

        if (!compra?.sucesso || !compra?.compra_id) {
            return NextResponse.json(
                {
                    erro:
                        compra?.mensagem ||
                        "Uma ou mais cotas estão indisponíveis.",
                },
                { status: 409 }
            );
        }

        const quantidade = numeros.length;
        const total = quantidade * 45;

        const clienteMP = new MercadoPagoConfig({ accessToken });
        const preferencia = new Preference(clienteMP);

        // Uma única preferência para todas as cotas selecionadas.
        const resultado = await preferencia.create({
            body: {
                items: [
                    {
                        id: compraEmLote
                            ? "compra-lote"
                            : String(numeros[0]).padStart(4, "0"),
                        title: compraEmLote
                            ? `${quantidade} cotas - Um Sonho por um Sonho`
                            : `Cota ${String(numeros[0]).padStart(4, "0")} - Um Sonho por um Sonho`,
                        quantity: quantidade,
                        unit_price: 45,
                        currency_id: "BRL",
                    },
                ],

                external_reference: compra.compra_id,

                metadata: {
                    compra_id: compra.compra_id,
                    numeros_cotas: numeros,
                    quantidade,
                    total_centavos: quantidade * 4500,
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

        // Salva a preferência na tabela correspondente.
        const tabela = compraEmLote
            ? "compras_online"
            : "compras_cotas";

        const { error: erroAtualizacao } = await supabase
            .from(tabela)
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
                        "Checkout criado, mas não foi possível registrar a preferência. Confira a compra antes de tentar novamente.",
                },
                { status: 500 }
            );
        }

      const checkoutUrl = resultado.sandbox_init_point;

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
            numeros,
            quantidade,
            total,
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
