
import { NextResponse, connection } from "next/server";
import { verificarSessaoAdmin } from "@/lib/admin-session";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function GET() {
  await connection();

  try {
    // Verifica se o administrador está autenticado
    const autenticado = await verificarSessaoAdmin();

    if (!autenticado) {
      return NextResponse.json(
        { erro: "Acesso não autorizado." },
        { status: 401 }
      );
    }

    // Busca somente compras pagas
    const { data: compras, error: erroCompras } = await supabaseAdmin
      .from("compras_cotas")
      .select(`
        id,
        participante_id,
        numero_cota,
        valor_centavos,
        origem_venda,
        metodo_pagamento,
        criado_em
      `)
      .eq("status_pagamento", "pago")
      .order("criado_em", { ascending: false });

    if (erroCompras) {
      console.error("Erro ao consultar compras:", erroCompras);

      return NextResponse.json(
        { erro: "Não foi possível consultar as compras." },
        { status: 500 }
      );
    }

    if (!compras || compras.length === 0) {
      return NextResponse.json(
        {
          compradores: [],
          totalCompradores: 0,
          totalCotas: 0,
          valorTotalCentavos: 0,
        },
        {
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }

    // Identifica os participantes das compras
    const participantesIds = [
      ...new Set(compras.map((compra) => compra.participante_id)),
    ];

    // Busca os dados dos participantes
    const { data: participantes, error: erroParticipantes } =
      await supabaseAdmin
        .from("participantes")
        .select("id, nome, telefone, email")
        .in("id", participantesIds);

    if (erroParticipantes) {
      console.error("Erro ao consultar participantes:", erroParticipantes);

      return NextResponse.json(
        { erro: "Não foi possível consultar os participantes." },
        { status: 500 }
      );
    }

    // Agrupa as compras por participante
    const compradoresMap = new Map();

    for (const compra of compras) {
      const participante = participantes?.find(
        (p) => p.id === compra.participante_id
      );

      if (!participante) continue;

      if (!compradoresMap.has(participante.id)) {
        compradoresMap.set(participante.id, {
          id: participante.id,
          nome: participante.nome,
          telefone: participante.telefone,
          email: participante.email,
          numeros: [],
          quantidadeCotas: 0,
          valorTotalCentavos: 0,
          compras: [],
        });
      }

      const comprador = compradoresMap.get(participante.id);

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

    return NextResponse.json(
      {
        compradores,
        totalCompradores: compradores.length,
        totalCotas,
        valorTotalCentavos,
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
