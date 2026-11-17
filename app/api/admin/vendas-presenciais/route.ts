
import { NextResponse } from "next/server";
import { verificarSessaoAdmin } from "@/lib/admin-session";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request: Request) {
  try {
    // 1. Verificar a sessão administrativa.
    const sessaoValida = await verificarSessaoAdmin();

    if (!sessaoValida) {
      return NextResponse.json(
        { erro: "Acesso não autorizado." },
        { status: 401 }
      );
    }

    // 2. Verificar a origem da requisição.
    const origem = request.headers.get("origin");
    const origemEsperada = new URL(request.url).origin;

    if (!origem || origem !== origemEsperada) {
      return NextResponse.json(
        { erro: "Origem da requisição inválida." },
        { status: 403 }
      );
    }

    // 3. Verificar o tipo de conteúdo.
    if (!request.headers.get("content-type")?.includes("application/json")) {
      return NextResponse.json(
        { erro: "Formato de requisição inválido." },
        { status: 415 }
      );
    }

    // 4. Ler e validar os dados.
    const dados = await request.json();

    const nome = typeof dados.nome === "string" ? dados.nome.trim() : "";
    const telefone =
      typeof dados.telefone === "string" ? dados.telefone.trim() : "";
    const email =
      typeof dados.email === "string" ? dados.email.trim() : "";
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

    // 5. Obter a identificação do administrador no servidor.
    const administrador = process.env.ADMIN_USER;

    if (!administrador) {
      console.error("ADMIN_USER não está configurado.");

      return NextResponse.json(
        { erro: "Configuração administrativa incompleta." },
        { status: 500 }
      );
    }

    // 6. Registrar a venda presencial no Supabase.
    const { data, error } = await supabaseAdmin.rpc(
      "registrar_venda_presencial",
      {
        p_nome: nome,
        p_telefone: telefone,
        p_email: email,
        p_numeros: numeros,
        p_registrado_por: administrador,
      }
    );

    if (error) {
      console.error("Erro ao registrar venda presencial:", error);

      const mensagem = error.message || "";

      if (
        mensagem.includes("não estão disponíveis") ||
        mensagem.includes("não foram encontradas")
      ) {
        return NextResponse.json(
          { erro: mensagem },
          { status: 409 }
        );
      }

      return NextResponse.json(
        { erro: "Não foi possível registrar a venda presencial." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      sucesso: true,
      resultado: data,
    });
  } catch (erro) {
    console.error("Erro na rota de vendas presenciais:", erro);

    return NextResponse.json(
      { erro: "Erro interno ao registrar a venda." },
      { status: 500 }
    );
  }
}
