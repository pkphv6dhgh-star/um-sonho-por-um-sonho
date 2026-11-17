
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function LoginAdmin() {
  const router = useRouter();

  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function realizarLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErro("");
    setCarregando(true);

    try {
      const resposta = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ usuario, senha }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        setErro(dados.erro || "Não foi possível entrar.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setErro("Erro de conexão. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FADADD] px-5 py-10">
      <section className="w-full max-w-md rounded-2xl border border-[#F3DCE7] bg-white p-7 shadow-lg sm:p-9">
        <div className="mb-8 text-center">
          <h1 className="font-serif text-3xl font-bold text-[#A94F7E]">
            Um Sonho por um Sonho
          </h1>

          <p className="mt-3 text-sm text-[#756570]">
            Área administrativa
          </p>
        </div>

        <form onSubmit={realizarLogin} className="space-y-5">
          <div>
            <label
              htmlFor="usuario"
              className="mb-2 block text-sm font-medium text-[#352832]"
            >
              Usuário
            </label>

            <input
              id="usuario"
              type="text"
              autoComplete="username"
              required
              maxLength={100}
              value={usuario}
              onChange={(event) => setUsuario(event.target.value)}
              className="w-full rounded-lg border border-[#F3DCE7] px-4 py-3 text-[#352832] outline-none focus:border-[#A94F7E] focus:ring-2 focus:ring-[#A94F7E]/20"
              placeholder="Digite seu usuário"
            />
          </div>

          <div>
            <label
              htmlFor="senha"
              className="mb-2 block text-sm font-medium text-[#352832]"
            >
              Senha
            </label>

            <input
              id="senha"
              type="password"
              autoComplete="current-password"
              required
              maxLength={200}
              value={senha}
              onChange={(event) => setSenha(event.target.value)}
              className="w-full rounded-lg border border-[#F3DCE7] px-4 py-3 text-[#352832] outline-none focus:border-[#A94F7E] focus:ring-2 focus:ring-[#A94F7E]/20"
              placeholder="Digite sua senha"
            />
          </div>

          {erro && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {erro}
            </p>
          )}

          <button
            type="submit"
            disabled={carregando}
            className="w-full rounded-lg bg-[#A94F7E] px-5 py-3 font-semibold text-white transition hover:bg-[#93466F] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {carregando ? "Verificando..." : "Entrar"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#756570]">
          Acesso restrito ao administrador.
        </p>
      </section>
    </main>
  );
}
