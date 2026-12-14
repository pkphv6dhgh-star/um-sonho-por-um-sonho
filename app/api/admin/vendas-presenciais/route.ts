import { NextResponse } from "next/server";
import { verificarSessaoAdmin } from "@/lib/admin-session";
import { pool } from "@/lib/db";

const VALOR_COTA_CENTAVOS = 4500;

function obterOrigemRequisicao(request: Request): string {
  const host =
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host");
  const proto =
    request.headers.get("x-forwarded-proto") ??
    new URL(request.url).protocol.replace(":", "");

  if (host) {
    return `${proto}://${host}`;
  }

  return new URL(request.url).origin;
}

export async function POST(request: Request) {
  try {
    // 1. Verificar a sessão administrativa
    const sessaoValida = await verificarSessaoAdmin();

    if (!sessaoValida) {
      return NextResponse.json(
        { erro: "Acesso não autorizado." },
        { status: 401 }
      );
    }

    // 2. Verificar a origem da requisição (considerando proxy reverso)
    const origem = request.headers.get("origin");
    const origemEsperada = obterOrigemRequisicao(request);
    const origensPermitidas = new Set([
      origemEsperada,
      new URL(request.url).origin,
      ...(process.env.NEXT_PUBLIC_APP_URL
        ? [new URL(process.env.NEXT_PUBLIC_APP_URL).origin]
        : []),
    ]);

    if (!origem || !origensPermitidas.has(origem)) {
      return NextResponse.json(
        { erro: "Origem da requisição inválida." },
        { status: 403 }
      );
    }

    // 3. Verificar o tipo de conteúdo
    if (!request.headers.get("content-type")?.includes("application/json")) {
      return NextResponse.json(
        { erro: "Formato de requisição inválido." },
        { status: 415 }
      );
    }

    // 4. Ler e validar os dados
    const dados = await request.json().catch(() => null);

    if (!dados || typeof dados !== "object") {
      return NextResponse.json(
        { erro: "Corpo da requisição inválido." },
        { status: 400 }
      );
    }

    const nome = typeof dados.nome === "string" ? dados.nome.trim() : "";
    const telefone =
      typeof dados.telefone === "string" ? dados.telefone.trim() : "";
    const email =
      typeof dados.email === "string" ? dados.email.trim().toLowerCase() : "";
    const numeros = dados.numeros;

    if (
      !nome ||
      nome.length > 150 ||
      !telefone ||
      telefone.length > 30 ||
      !email ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        { erro: "Confira o nome, telefone e e-mail informados." },
        { status: 400 }
      );
    }

    if (
      !Array.isArray(numeros) ||
      numeros.length === 0 ||
      numeros.length > 1000 ||
      !numeros.every(
        (numero: unknown) =>
          Number.isInteger(numero) &&
          (numero as number) >= 1 &&
          (numero as number) <= 1000
      )
    ) {
      return NextResponse.json(
        { erro: "Seleção de cotas inválida." },
        { status: 400 }
      );
    }

    if (new Set(numeros).size !== numeros.length) {
      return NextResponse.json(
        { erro: "Existem cotas repetidas na seleção." },
        { status: 400 }
      );
    }

    // 5. Identificação do administrador
    const administrador = process.env.ADMIN_USER;

    if (!administrador) {
      console.error("ADMIN_USER não está configurado.");

      return NextResponse.json(
        { erro: "Configuração administrativa incompleta." },
        { status: 500 }
      );
    }

    // 6. Iniciar transação PostgreSQL
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      // Bloqueia as cotas selecionadas durante a transação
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

      // Verifica se todas as cotas existem e estão livres
      const cotasDisponiveis =
        resultadoCotas.rows.length === numeros.length &&
        resultadoCotas.rows.every((cota) => cota.status === "livre");

      if (!cotasDisponiveis) {
        await client.query("ROLLBACK");

        return NextResponse.json(
          { erro: "Uma ou mais cotas não estão disponíveis." },
          { status: 409 }
        );
      }

      // 7. Cadastrar participante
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

      // 8. Registrar todas as cotas como vendas presenciais pagas
      await client.query(
        `
          INSERT INTO public.compras_cotas (
            participante_id,
            numero_cota,
            status_pagamento,
            origem_venda,
            metodo_pagamento,
            valor_centavos,
            registrado_por
          )
          SELECT
            $1,
            numero,
            'pago',
            'presencial',
            'dinheiro',
            $4,
            $3
          FROM unnest($2::integer[]) AS numero
        `,
        [participanteId, numeros, administrador, VALOR_COTA_CENTAVOS]
      );

      // 9. Atualizar situação das cotas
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
        [numeros]
      );

      // 10. Confirmar a transação
      await client.query("COMMIT");

      return NextResponse.json({
        sucesso: true,
        resultado: {
          participante_id: participanteId,
          numeros,
          quantidade: numeros.length,
          valor_total_centavos: numeros.length * VALOR_COTA_CENTAVOS,
        },
      });
    } catch (erro) {
      await client.query("ROLLBACK");
      throw erro;
    } finally {
      client.release();
    }
  } catch (erro) {
    console.error("Erro na rota de vendas presenciais:", erro);

    return NextResponse.json(
      { erro: "Erro interno ao registrar a venda." },
      { status: 500 }
    );
  }
}