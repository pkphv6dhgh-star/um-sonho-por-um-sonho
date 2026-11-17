
import { NextResponse } from "next/server";
import { encerrarSessaoAdmin } from "@/lib/admin-session";



export async function POST() {
  try {
    await encerrarSessaoAdmin();

    return NextResponse.json({
      sucesso: true,
      mensagem: "Sessão encerrada.",
    });
  } catch (erro) {
    console.error("Erro ao encerrar sessão:", erro);

    return NextResponse.json(
      { erro: "Não foi possível encerrar a sessão." },
      { status: 500 }
    );
  }
}
