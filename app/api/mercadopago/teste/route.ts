
import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { MercadoPagoConfig, Preference } from "mercadopago";

export async function POST(request: Request) {
  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
  const webhookUrl = process.env.MERCADOPAGO_WEBHOOK_URL || "";
  const siteUrl = process.env.MERCADOPAGO_SITE_URL || "";

  if (!accessToken) {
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
      if (dados.numeros.length < 1 || dados.numeros.length > 1000) {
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

    // Reserva as cotas no PostgreSQL.
    const client = await pool.connect();

    let compraId: string;
    const reservaExpiraEm = new Date(Date.now() + 15 * 60 * 1000);

    try {
      await client.query("BEGIN");

      // Bloqueia as cotas durante a transação.
      const resultadoCotas = await client.query<{
        numero: number;
        status: string;
      }>(
        `
          SELECT numero, status
          FROM public.raffle_numbers
          WHERE numero = ANY($1::integer[])
          ORDER BY numero
          FOR UPDATE
        `,
        [numeros]
      );

      const cotasDisponiveis =
        resultadoCotas.rows.length === numeros.length &&
        resultadoCotas.rows.every((cota) => cota.status === "livre");

      if (!cotasDisponiveis) {
        await client.query("ROLLBACK");

        return NextResponse.json(
          { erro: "Uma ou mais cotas estão indisponíveis." },
          { status: 409 }
        );
      }

      // Cria o participante.
      const resultadoParticipante = await client.query<{
        id: string;
      }>(
        `
          INSERT INTO public.participantes (
            nome,
            telefone,
            email
          )
          VALUES ($1, $2, $3)
          RETURNING id
        `,
        [nome, telefone, email]
      );

      const participanteId = resultadoParticipante.rows[0].id;

      if (compraEmLote) {
        // Cria o grupo de compra.
        const resultadoGrupo = await client.query<{
          id: string;
        }>(
          `
            INSERT INTO public.compras_online (
              participante_id,
              status_pagamento,
              total_centavos,
              reserva_expira_em
            )
            VALUES ($1, 'pendente', $2, $3)
            RETURNING id
          `,
          [participanteId, numeros.length * 4500, reservaExpiraEm]
        );

        compraId = resultadoGrupo.rows[0].id;

        // Registra cada cota vinculada ao grupo.
        await client.query(
          `
            INSERT INTO public.compras_cotas (
              participante_id,
              numero_cota,
              status_pagamento,
              reserva_expira_em,
              origem_venda,
              metodo_pagamento,
              valor_centavos,
              grupo_compra_id
            )
            SELECT
              $1,
              numero,
              'pendente',
              $3,
              'online',
              'mercado_pago',
              4500,
              $4
            FROM unnest($2::integer[]) AS numero
          `,
          [participanteId, numeros, reservaExpiraEm, compraId]
        );
      } else {
        // Cria a compra individual.
        const resultadoCompra = await client.query<{
          id: string;
        }>(
          `
            INSERT INTO public.compras_cotas (
              participante_id,
              numero_cota,
              status_pagamento,
              reserva_expira_em,
              origem_venda,
              metodo_pagamento,
              valor_centavos
            )
            VALUES ($1, $2, 'pendente', $3, 'online', 'mercado_pago', 4500)
            RETURNING id
          `,
          [participanteId, numeros[0], reservaExpiraEm]
        );

        compraId = resultadoCompra.rows[0].id;
      }

      // Atualiza as cotas para reservadas.
      await client.query(
        `
          UPDATE public.raffle_numbers
          SET
            status = 'reservada',
            reservado_ate = $2,
            reserva_expira_em = $2,
            updated_at = NOW()
          WHERE numero = ANY($1::integer[])
        `,
        [numeros, reservaExpiraEm]
      );

      await client.query("COMMIT");
    } catch (erro) {
      await client.query("ROLLBACK");
      throw erro;
    } finally {
      client.release();
    }

    
    // Cria a preferência no Mercado Pago.
    const quantidade = numeros.length;
    const total = quantidade * 45;

    const clienteMP = new MercadoPagoConfig({ accessToken });
    const preferencia = new Preference(clienteMP);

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

        external_reference: compraId,

        metadata: {
          compra_id: compraId,
          numeros_cotas: numeros,
          quantidade,
          total_centavos: quantidade * 4500,
        },

        // Mantém os meios de pagamento habilitados na conta.
        // Não exclui Pix nem cartão.
       
payment_methods: {
  default_payment_method_id: "pix",
  excluded_payment_types: [
    { id: "credit_card" },
    { id: "debit_card" },
    { id: "ticket" },
    { id: "atm" },
    { id: "prepaid_card" },
  ],
  excluded_payment_methods: [
    { id: "account_money" },
  ],
  installments: 1,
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

    // Salva a preferência no registro correspondente.
    const tabela = compraEmLote
      ? "public.compras_online"
      : "public.compras_cotas";

    const atualizacao = await pool.query(
      `
        UPDATE ${tabela}
        SET mercado_pago_preference_id = $1
        WHERE id = $2
      `,
      [String(resultado.id), compraId]
    );

    if (atualizacao.rowCount !== 1) {
      console.error(
        "Não foi possível localizar a compra para salvar a preferência."
      );

      return NextResponse.json(
        {
          erro:
            "Checkout criado, mas não foi possível registrar a preferência. Confira a compra antes de tentar novamente.",
        },
        { status: 500 }
      );
    }

    const checkoutUrl = resultado.init_point;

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
      compraId,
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
