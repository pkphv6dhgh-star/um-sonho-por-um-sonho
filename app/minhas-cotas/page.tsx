"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Cota = {
  numero: number;
  data_compra: string;
};

export default function MinhasCotas() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [cotas, setCotas] = useState<Cota[]>([]);
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [consultou, setConsultou] = useState(false);

  async function consultarCotas(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCarregando(true);
    setMensagem("");

    try {
      const resposta = await fetch("/api/minhas-cotas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        setMensagem(dados.erro || "Não foi possível consultar suas cotas.");
        return;
      }

      setEmail(dados.email);
      setCotas(dados.cotas);
      setConsultou(true);
    } catch {
      setMensagem("Erro de conexão. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  }

  function sair() {
    setEmail("");
    setCotas([]);
    setMensagem("");
    setConsultou(false);
    router.push("/");
  }

  return (
    <main className="min-h-screen bg-[#fff8fb] px-5 py-16 text-[#29202a]">
      <div className="mx-auto max-w-3xl">
        <div className="rounded-3xl border border-[#f1d2e0] bg-white p-8 shadow-xl sm:p-10">
          {!consultou ? (
            <>
              <div className="text-center">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#d2006c]">
                  Área do participante
                </span>
                <h1 className="mt-4 font-serif text-4xl">Minhas cotas</h1>
                <p className="mt-4 text-sm leading-7 text-[#806f79]">
                  Informe o e-mail utilizado na compra para consultar suas cotas pagas.
                </p>
              </div>

              <form onSubmit={consultarCotas} className="mt-8 space-y-5">
                <div>
                  <label htmlFor="email" className="mb-2 block text-sm font-semibold text-[#665560]">
                    Seu e-mail
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="seuemail@email.com"
                    className="w-full rounded-xl border border-[#e8b5cd] px-4 py-3 outline-none transition focus:border-[#d2006c] focus:ring-2 focus:ring-pink-100"
                  />
                </div>

                <button
                  type="submit"
                  disabled={carregando}
                  className="w-full rounded-xl bg-[#e52b87] px-6 py-4 font-bold text-white shadow-md transition hover:bg-[#d2006c] disabled:opacity-60"
                >
                  {carregando ? "Consultando..." : "Consultar"}
                </button>
              </form>

              {mensagem && (
                <p className="mt-6 rounded-xl bg-[#fff5fa] p-4 text-center text-sm text-[#9c3569]">
                  {mensagem}
                </p>
              )}
            </>
          ) : (
            <>
              <div className="text-center">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#d2006c]">
                  Área do participante
                </span>
                <h1 className="mt-4 font-serif text-4xl">Minhas cotas</h1>
                <p className="mt-3 text-sm text-[#806f79]">
                  Confira suas cotas com pagamento confirmado.
                </p>
              </div>

              <div className="mt-8 rounded-2xl border border-[#f1d2e0] bg-[#fff5fa] p-5">
                <span className="text-xs font-bold uppercase tracking-wider text-[#927e89]">
                  E-mail do participante
                </span>
                <p className="mt-2 break-all font-semibold text-[#d2006c]">{email}</p>
              </div>

              <div className="mt-8">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-bold">Cotas pagas</h2>
                  <span className="rounded-full bg-[#fce4ef] px-4 py-2 text-sm font-bold text-[#d2006c]">
                    {cotas.length} cotas
                  </span>
                </div>

                {cotas.length === 0 ? (
                  <p className="mt-5 rounded-xl bg-[#fff8fb] p-5 text-center text-sm text-[#806f79]">
                    Nenhuma cota com pagamento confirmado foi encontrada para este e-mail.
                  </p>
                ) : (
                  <div className="mt-5 space-y-3">
                    {cotas.map((cota, indice) => (
                      <div
                        key={`${cota.numero}-${indice}`}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-[#f1d2e0] bg-white p-5 sm:flex-row sm:items-center"
                      >
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#927e89]">
                            Número da cota
                          </span>
                          <p className="mt-1 font-serif text-3xl font-bold text-[#d2006c]">
                            {String(cota.numero).padStart(4, "0")}
                          </p>
                        </div>

                        <div className="sm:text-right">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#927e89]">
                            Data e hora da compra
                          </span>
                          <p className="mt-2 text-sm font-semibold text-[#665560]">
                            {new Date(cota.data_compra).toLocaleString("pt-BR")}
                          </p>
                          <span className="mt-2 inline-block rounded-full bg-[#f0f9f2] px-3 py-1 text-xs font-bold text-[#438456]">
                            Pagamento confirmado
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={sair}
                className="mt-9 w-full rounded-xl bg-[#e52b87] px-6 py-4 font-bold text-white shadow-md transition hover:bg-[#d2006c]"
              >
                Sair
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
