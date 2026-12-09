
"use client";

import { useState } from "react";

type Comprador = {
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
    data: string;
  }[];
};

type PagamentoEmRevisao = {
  id: string;
  numero: number;
  valorCentavos: number;
  data: string;
  nome: string;
  telefone: string;
  email: string;
  grupoCompraId: string | null;
  pagamentoId: string | null;
};

type ResultadoCompras = {
  compradores: Comprador[];
  totalCompradores: number;
  totalCotas: number;
  valorTotalCentavos: number;
  pagamentosEmRevisao: PagamentoEmRevisao[];
  totalPagamentosEmRevisao: number;
  erro?: string;
};

export default function ConsultarCompras() {
  const [aberto, setAberto] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [resultado, setResultado] = useState<ResultadoCompras | null>(null);
  const [erro, setErro] = useState("");

  function formatarValor(centavos: number) {
    return (centavos / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function formatarData(data: string) {
    return new Date(data).toLocaleString("pt-BR");
  }

  async function carregarCompras() {
    setCarregando(true);
    setErro("");

    try {
      const resposta = await fetch("/api/admin/compras", {
        method: "GET",
        cache: "no-store",
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.erro || "Não foi possível carregar as compras.");
      }

      setResultado(dados);
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Erro ao consultar as compras."
      );
    } finally {
      setCarregando(false);
    }
  }

  async function alternarConsulta() {
    if (aberto) {
      setAberto(false);
      return;
    }

    setAberto(true);
    await carregarCompras();
  }

  return (
    <section className="mt-6 rounded-2xl border border-[#F3DCE7] bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[#A94F7E]">
            Compras registradas
          </h2>

          <p className="mt-1 text-sm text-[#756570]">
            Consulte os participantes e os valores das compras pagas.
          </p>
        </div>

        <button
          type="button"
          onClick={alternarConsulta}
          disabled={carregando}
          className="rounded-xl bg-[#A94F7E] px-5 py-3 font-semibold text-white transition hover:bg-[#913D69] disabled:opacity-60"
        >
          {aberto ? "Ocultar compras" : "Consultar compras"}
        </button>
      </div>

      {aberto && (
        <div className="mt-6">
          {carregando && (
            <p className="py-6 text-center text-[#756570]">
              Carregando compras...
            </p>
          )}

          {erro && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {erro}
              <button
                type="button"
                onClick={carregarCompras}
                className="ml-2 font-semibold underline"
              >
                Tentar novamente
              </button>
            </div>
          )}

          {resultado && !carregando && (
            <>
              <div className="mb-6 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl bg-[#FFF4F8] p-5">
                  <p className="text-sm text-[#756570]">Compradores</p>
                  <p className="mt-2 text-2xl font-bold text-[#A94F7E]">
                    {resultado.totalCompradores}
                  </p>
                </div>

                <div className="rounded-xl bg-[#FFF4F8] p-5">
                  <p className="text-sm text-[#756570]">Cotas vendidas</p>
                  <p className="mt-2 text-2xl font-bold text-[#A94F7E]">
                    {resultado.totalCotas}
                  </p>
                </div>

                <div className="rounded-xl bg-[#FFF4F8] p-5">
                  <p className="text-sm text-[#756570]">
                    Valor total registrado
                  </p>
                  <p className="mt-2 text-2xl font-bold text-[#A94F7E]">
                    {formatarValor(resultado.valorTotalCentavos)}
                  </p>
                </div>
              </div>

              {resultado.compradores.length === 0 ? (
                <p className="rounded-xl bg-[#FFF8FB] p-6 text-center text-[#756570]">
                  Nenhuma compra paga foi encontrada.
                </p>
              ) : (
                <div className="space-y-4">
                  {resultado.compradores.map((comprador) => (
                    <article
                      key={comprador.id}
                      className="rounded-xl border border-[#F3DCE7] p-5"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <h3 className="font-semibold text-[#352832]">
                            {comprador.nome}
                          </h3>

                          <p className="mt-1 text-sm text-[#756570]">
                            {comprador.telefone}
                          </p>

                          <p className="text-sm text-[#756570]">
                            {comprador.email}
                          </p>
                        </div>

                        <div className="sm:text-right">
                          <p className="text-sm text-[#756570]">
                            {comprador.quantidadeCotas}{" "}
                            {comprador.quantidadeCotas === 1 ? "cota" : "cotas"}
                          </p>

                          <p className="mt-1 text-xl font-bold text-[#A94F7E]">
                            {formatarValor(comprador.valorTotalCentavos)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 border-t border-[#F3DCE7] pt-4">
                        <p className="text-sm font-semibold text-[#756570]">
                          Números comprados
                        </p>

                        <div className="mt-2 flex flex-wrap gap-2">
                          {[...comprador.numeros]
                            .sort((a, b) => a - b)
                            .map((numero) => (
                              <span
                                key={numero}
                                className="rounded-lg bg-[#FFF0F5] px-3 py-1.5 text-sm font-semibold text-[#A94F7E]"
                              >
                                {String(numero).padStart(4, "0")}
                              </span>
                            ))}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {/* Pagamentos que precisam de análise */}
              <div className="mt-8 border-t border-[#F3DCE7] pt-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-amber-700">
                      Pagamentos em revisão
                    </h3>
                    <p className="mt-1 text-sm text-[#756570]">
                      Pagamentos aprovados que precisam de conferência.
                    </p>
                  </div>

                  <span className="w-fit rounded-lg bg-amber-50 px-3 py-2 text-sm font-bold text-amber-700">
                    {resultado.totalPagamentosEmRevisao ?? 0} em revisão
                  </span>
                </div>

                {!resultado.pagamentosEmRevisao ||
                resultado.pagamentosEmRevisao.length === 0 ? (
                  <p className="mt-4 rounded-xl bg-[#FFF8FB] p-5 text-center text-[#756570]">
                    Nenhum pagamento aguardando revisão.
                  </p>
                ) : (
                  <div className="mt-4 space-y-4">
                    {resultado.pagamentosEmRevisao.map((pagamento) => (
                      <article
                        key={pagamento.id}
                        className="rounded-xl border border-amber-200 bg-amber-50/40 p-5"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <span className="inline-block rounded-md bg-amber-100 px-2 py-1 text-xs font-bold text-amber-800">
                              AGUARDANDO CONFERÊNCIA
                            </span>

                            <h4 className="mt-3 font-semibold text-[#352832]">
                              {pagamento.nome}
                            </h4>

                            <p className="mt-1 text-sm text-[#756570]">
                              {pagamento.telefone}
                            </p>

                            <p className="text-sm text-[#756570]">
                              {pagamento.email}
                            </p>
                          </div>

                          <div className="sm:text-right">
                            <p className="text-sm text-[#756570]">
                              Cota
                            </p>
                            <p className="text-xl font-bold text-amber-700">
                              {String(pagamento.numero).padStart(4, "0")}
                            </p>
                            <p className="mt-1 font-semibold text-[#352832]">
                              {formatarValor(pagamento.valorCentavos)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 space-y-1 border-t border-amber-200 pt-3 text-xs text-[#756570]">
                          <p>
                            Data: {formatarData(pagamento.data)}
                          </p>

                          <p>
                            Tipo:{" "}
                            {pagamento.grupoCompraId
                              ? "Compra agrupada"
                              : "Compra individual"}
                          </p>

                          <p className="break-all">
                            ID do pagamento:{" "}
                            {pagamento.pagamentoId || "Não informado"}
                          </p>

                          {pagamento.grupoCompraId && (
                            <p className="break-all">
                              ID do grupo: {pagamento.grupoCompraId}
                            </p>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={carregarCompras}
                disabled={carregando}
                className="mt-5 rounded-xl border border-[#A94F7E] px-5 py-2.5 text-sm font-semibold text-[#A94F7E] transition hover:bg-[#FFF4F8] disabled:opacity-60"
              >
                Atualizar consulta
              </button>
            </>
          )}
        </div>
      )}
    </section>
  );
}
