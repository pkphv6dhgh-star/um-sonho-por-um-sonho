
import { NextResponse, connection } from "next/server";
import { verificarSessaoAdmin } from "@/lib/admin-session";
import { pool } from "@/lib/db";

export async function GET() {
  await connection();

  try {
    // Verifica se o administrador está autenticado.
    const autenticado = await verificarSessaoAdmin();

    if (!autenticado) {
      return NextResponse.json(
        { erro: "Acesso não autorizado." },
        { status: 401 }
      );
    }

    // Busca somente compras pagas.
    const resultado = await pool.query<{
      id: string;
      participante_id: string;
      numero_cota: number;
      valor_centavos: number;
      origem_venda: string;
      metodo_pagamento: string;
      criado_em: Date;
      nome: string;
      telefone: string;
      email: string;
    }>(`
      SELECT
        cc.id,
        cc.participante_id,
        cc.numero_cota,
        cc.valor_centavos,
        cc.origem_venda,
        cc.metodo_pagamento,
        cc.criado_em,
        p.nome,
        p.telefone,
        p.email
      FROM public.compras_cotas AS cc
      INNER JOIN public.participantes AS p
        ON p.id = cc.participante_id
      WHERE cc.status_pagamento = 'pago'
      ORDER BY cc.criado_em DESC
    `);

    const compras = resultado.rows;

    // Agrupa as compras pagas por participante.
    const compradoresMap = new Map<
      string,
      {
        id: string;
        nome: string;
        telefone: string;
        email: string;
        numeros: number[];
        quantidadeCotas: number;
        valorTotalCentavos: number;
        compras: {
          origem: string;
          metodoPagamento: string;
          data: Date;
        }[];
      }
    >();

    for (const compra of compras) {
      if (!compradoresMap.has(compra.participante_id)) {
        compradoresMap.set(compra.participante_id, {
          id: compra.participante_id,
          nome: compra.nome,
          telefone: compra.telefone,
          email: compra.email,
          numeros: [],
          quantidadeCotas: 0,
          valorTotalCentavos: 0,
          compras: [],
        });
      }

      const comprador = compradoresMap.get(compra.participante_id)!;

      comprador.numeros.push(compra.numero_cota);
      comprador.quantidadeCotas += 1;
      comprador.valorTotalCentavos += compra.valor_centavos;

      comprador.compras.push({
        origem: compra.origem_venda,
        metodoPagamento: compra.metodo_pagamento,
        data: compra.criado_em,
      });
    }

    const compradores = Array.from(compradoresMap.values());

    const totalCotas = compradores.reduce(
      (total, comprador) => total + comprador.quantidadeCotas,
      0
    );

    const valorTotalCentavos = compradores.reduce(
      (total, comprador) => total + comprador.valorTotalCentavos,
      0
    );

    // Busca separadamente os pagamentos que precisam de análise.
    const resultadoRevisao = await pool.query<{
      id: string;
      numero_cota: number;
      valor_centavos: number;
      criado_em: Date;
      nome: string;
      telefone: string;
      email: string;
      grupo_compra_id: string | null;
      mercado_pago_payment_id: string | null;
    }>(`
      SELECT
        cc.id,
        cc.numero_cota,
        cc.valor_centavos,
        cc.criado_em,
        p.nome,
        p.telefone,
        p.email,
        cc.grupo_compra_id,
        COALESCE(
          cc.mercado_pago_payment_id,
          co.mercado_pago_payment_id
        ) AS mercado_pago_payment_id
      FROM public.compras_cotas AS cc
      INNER JOIN public.participantes AS p
        ON p.id = cc.participante_id
      LEFT JOIN public.compras_online AS co
        ON co.id = cc.grupo_compra_id
      WHERE cc.status_pagamento = 'revisao'
      ORDER BY cc.criado_em DESC
    `);

    const pagamentosEmRevisao = resultadoRevisao.rows.map((compra) => ({
      id: compra.id,
      numero: compra.numero_cota,
      valorCentavos: compra.valor_centavos,
      data: compra.criado_em,
      nome: compra.nome,
      telefone: compra.telefone,
      email: compra.email,
      grupoCompraId: compra.grupo_compra_id,
      pagamentoId: compra.mercado_pago_payment_id,
    }));

    return NextResponse.json(
      {
        compradores,
        totalCompradores: compradores.length,
        totalCotas,
        valorTotalCentavos,
        pagamentosEmRevisao,
        totalPagamentosEmRevisao: pagamentosEmRevisao.length,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (erro) {
    console.error("Erro na API de compras:", erro);

    return NextResponse.json(
      { erro: "Erro interno ao consultar as compras." },
      { status: 500 }
    );
  }
}
