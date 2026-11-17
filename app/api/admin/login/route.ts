
import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { criarSessaoAdmin } from "@/lib/admin-session";

function compararCredenciais(
  valorRecebido: string,
  valorCorreto: string
): boolean {
  const recebido = createHash("sha256")
    .update(valorRecebido)
    .digest();

  const correto = createHash("sha256")
    .update(valorCorreto)
    .digest();

  return timingSafeEqual(recebido, correto);
}

export async function POST(request: Request) {
  try {
    const usuarioCorreto = process.env.ADMIN_USER;
    const senhaCorreta = process.env.ADMIN_PASSWORD;

    if (!usuarioCorreto || !senhaCorreta) {
      console.error("Credenciais administrativas não configuradas.");

      return NextResponse.json(
        { erro: "Configuração do servidor incompleta." },
        { status: 500 }
      );
    }

    const dados = await request.json();

    const usuario =
      typeof dados.usuario === "string" ? dados.usuario : "";

    const senha =
      typeof dados.senha === "string" ? dados.senha : "";

    if (usuario.length > 100 || senha.length > 200) {
      return NextResponse.json(
        { erro: "Credenciais inválidas." },
        { status: 401 }
      );
    }

    const usuarioValido = compararCredenciais(
      usuario,
      usuarioCorreto
    );

    const senhaValida = compararCredenciais(
      senha,
      senhaCorreta
    );

    if (!usuarioValido || !senhaValida) {
      return NextResponse.json(
        { erro: "Usuário ou senha incorretos." },
        { status: 401 }
      );
    }

    await criarSessaoAdmin();

    return NextResponse.json({
      sucesso: true,
      mensagem: "Login realizado com sucesso.",
    });
  } catch (erro) {
    console.error("Erro ao realizar login administrativo:", erro);

    return NextResponse.json(
      { erro: "Não foi possível realizar o login." },
      { status: 500 }
    );
  }
}
