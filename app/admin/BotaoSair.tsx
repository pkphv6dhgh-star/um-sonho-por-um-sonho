
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function BotaoSair() {
  const router = useRouter();
  const [carregando, setCarregando] = useState(false);

  async function sair() {
    setCarregando(true);

    try {
      const resposta = await fetch("/api/admin/logout", {
        method: "POST",
      });

      if (!resposta.ok) {
        throw new Error("Não foi possível encerrar a sessão.");
      }

      router.replace("/admin/login");
      router.refresh();
    } catch {
      alert("Erro ao sair. Tente novamente.");
      setCarregando(false);
    }
  }

  return (
    <button
      type="button"
      onClick={sair}
      disabled={carregando}
      className="rounded-lg bg-[#A94F7E] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#93466F] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {carregando ? "Saindo..." : "Sair"}
    </button>
  );
}
