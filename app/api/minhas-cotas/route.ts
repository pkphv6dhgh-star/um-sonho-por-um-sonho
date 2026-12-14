import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const dados = await request.json().catch(() => null);
    const email = String(dados?.email ?? "").trim().toLowerCase();

    if (
      !email ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        { erro: "Informe um e-mail válido." },
        { status: 400 }
      );
    }

    const resultado = await pool.query<{
      numero: number;
      data_compra: Date;
    }>(
      `
        SELECT
          cc.numero_cota AS numero,
          cc.criado_em AS data_compra
        FROM public.compras_cotas cc
        INNER JOIN public.participantes p
          ON p.id = cc.participante_id
        WHERE LOWER(TRIM(p.email)) = $1
          AND cc.status_pagamento = 'pago'
        ORDER BY cc.criado_em DESC, cc.numero_cota
      `,
      [email]
    );

    return NextResponse.json({
      email,
      cotas: resultado.rows,
    });
  } catch (erro) {
    console.error("Erro ao consultar minhas cotas:", erro);

    return NextResponse.json(
      { erro: "Não foi possível consultar suas cotas." },
      { status: 500 }
    );
  }
}