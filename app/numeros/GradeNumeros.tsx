
"use client";

import { useEffect, useState } from "react";

type Cota = {
    numero: string;
    status: "livre" | "reservada" | "paga";
};

type ResultadoPagamento = {
    erro?: string;
    checkoutUrl?: string;
    checkoutUrlTeste?: string;
};

export default function GradeNumeros() {
    const [cotas, setCotas] = useState<Cota[]>([]);
    const [erro, setErro] = useState(false);
    const [carregando, setCarregando] = useState(true);
    const [ultimaAtualizacao, setUltimaAtualizacao] = useState("");
    const [cotaSelecionada, setCotaSelecionada] = useState("");
    const [pagando, setPagando] = useState(false);
    const [erroPagamento, setErroPagamento] = useState("");

    const [nome, setNome] = useState("");
    const [telefone, setTelefone] = useState("");
    const [email, setEmail] = useState("");


useEffect(() => {
    let ativo = true;

    async function carregarCotas() {
        try {
            const resposta = await fetch("/api/cotas", {
                cache: "no-store",
            });

            if (!resposta.ok) {
                throw new Error("Falha ao consultar as cotas.");
            }

            const resultado: { total: number; cotas: Cota[] } =
                await resposta.json();

            if (!ativo) return;

            setCotas(resultado.cotas);
            setErro(false);
            setUltimaAtualizacao(
                new Date().toLocaleTimeString("pt-BR")
            );
        } catch (erroConsulta) {
            if (!ativo) return;

            console.error("Erro ao carregar cotas:", erroConsulta);
            setErro(true);
        } finally {
            if (ativo) {
                setCarregando(false);
            }
        }
    }

    void carregarCotas();

    const intervalo = setInterval(() => {
        void carregarCotas();
    }, 30000);

    return () => {
        ativo = false;
        clearInterval(intervalo);
    };
}, []);


    const livres = cotas.filter(
        (cota) => cota.status === "livre"
    ).length;

    const reservadas = cotas.filter(
        (cota) => cota.status === "reservada"
    ).length;

    const pagas = cotas.filter(
        (cota) => cota.status === "paga"
    ).length;

    const cotaAtual = cotas.find(
        (cota) => cota.numero === cotaSelecionada
    );

    async function iniciarPagamento() {
        setErroPagamento("");

        if (!cotaSelecionada || !cotaAtual ||
            cotaAtual.status !== "livre") {
            setErroPagamento("Selecione uma cota que esteja livre.");
            return;
        }

        if (!nome.trim() || !telefone.trim() || !email.trim()) {
            setErroPagamento("Preencha nome, telefone e e-mail.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            setErroPagamento("Informe um e-mail válido.");
            return;
        }

        setPagando(true);

        try {
            const resposta = await fetch(
                "/api/mercadopago/teste",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        numero: cotaSelecionada,
                        nome: nome.trim(),
                        telefone: telefone.trim(),
                        email: email.trim(),
                    }),
                }
            );

            const resultado: ResultadoPagamento =
                await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    resultado.erro ||
                    "Não foi possível iniciar o pagamento."
                );
            }

            const url =
                resultado.checkoutUrlTeste ||
                resultado.checkoutUrl;

            if (!url) {
                throw new Error(
                    "O Mercado Pago não retornou uma URL de pagamento."
                );
            }

            window.location.href = url;
        } catch (erro) {
            console.error("Erro ao iniciar pagamento:", erro);

            setErroPagamento(
                erro instanceof Error
                    ? erro.message
                    : "Ocorreu um erro ao iniciar o pagamento."
            );

            setPagando(false);
        }
    }

    if (carregando) {
        return (
            <p className="py-10 text-center">
                Carregando números...
            </p>
        );
    }

    if (erro && cotas.length === 0) {
        return (
            <div className="py-10 text-center">
                <p className="text-red-700">
                    Não foi possível carregar os números.
                </p>

                <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="mt-4 rounded-lg bg-green-800 px-4 py-2 text-white hover:bg-green-900"
                >
                    Tentar novamente
                </button>
            </div>
        );
    }

    return (
       <section className="min-h-screen bg-gradient-to-r from-white to-[#FEDFEB] px-4 py-10 font-sans text-gray-900 sm:px-6">
            <div className="mx-auto max-w-6xl">

                <section className="rounded-2xl bg-[#FDF9F7] px-6 py-8 text-white sm:px-8">

                    <p className="font-[Arial]  text-[30px] uppercase tracking-wide text-[#D2006C]">
                        Rumo à Espanha
                    </p>


                    <p className="font-[arial] mt-3 max-w-2xl text-[30px] uppercase  leading-8 text-black">
                        Escolha suas cotas.
                    </p>

                    <p className="mt-4 text-[18px] font-medium text-black">
                        1000 cotas · R$ 45,00 cada · atualização em tempo real
                    </p>

                </section>

                <section
                    aria-label="Resumo das cotas"
                    className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4"
                >
                    <Indicador
                        titulo="Total cadastrado"
                        valor={cotas.length}
                        cor="text-[#D2006C]"
                    />

                    <Indicador
                        titulo="Livres"
                        valor={livres}
                        cor="text-[#16A34A]"
                    />

                    <Indicador
                        titulo="Reservadas"
                        valor={reservadas}
                        cor="text-[#E99B20]"
                    />

                    <Indicador
                        titulo="Pagas"
                        valor={pagas}
                        cor="text-[#2563EB]"
                    />
                </section>

              <section className="mt-8 rounded-2xl border border-gray-200 bg-[#FAF7F2] p-5 shadow-sm sm:p-8">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <h2 className="text-xl font-bold">
                            Grade de números
                        </h2>

                        <div className="text-sm">
                            <p className="text-gray-500">
                                Consulta realizada:{" "}
                                {ultimaAtualizacao || "—"}
                            </p>

                            <button
                                type="button"
                                disabled={carregando}
                                onClick={() => window.location.reload()}
                                className="mt-2 text-green-800 underline hover:text-green-950 disabled:opacity-50"
                            >
                                Atualizar números
                            </button>
                        </div>
                    </div>

                    {erro && (
                        <div
                            role="alert"
                            className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                        >
                            Não foi possível carregar os dados mais recentes.
                        </div>
                    )}

                    <div className="mt-4 flex flex-wrap gap-4 text-sm">
                        <Legenda cor="bg-green-500" texto="Livre" />
                        <Legenda cor="bg-yellow-400" texto="Reservada" />
                        <Legenda cor="bg-blue-500" texto="Paga" />
                    </div>

                    <div className="mt-6 grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12">
                        {cotas.map((cota) => {
                            const selecionada =
                                cotaSelecionada === cota.numero;

                            const livre = cota.status === "livre";

                            return (
                                <button
                                    key={cota.numero}
                                    type="button"
                                    disabled={!livre || pagando}
                                    onClick={() => {
                                        setCotaSelecionada(
                                            selecionada ? "" : cota.numero
                                        );
                                        setErroPagamento("");
                                    }}
                                    aria-pressed={selecionada}
                                    title={`Número ${cota.numero} — ${cota.status}`}
                                    className={`rounded-lg border px-1 py-3 text-center text-xs font-semibold transition sm:text-sm ${selecionada
                                        ? "border-green-900 bg-green-800 text-white ring-2 ring-green-300"
                                        : livre
                                            ? "border-green-200 bg-green-50 text-green-800 hover:border-green-500 hover:bg-green-100"
                                            : cota.status === "reservada"
                                                ? "cursor-not-allowed border-yellow-200 bg-yellow-50 text-yellow-900 opacity-70"
                                                : "cursor-not-allowed border-blue-200 bg-blue-50 text-blue-900 opacity-70"
                                        }`}
                                >
                                    {cota.numero}
                                </button>
                            );
                        })}
                    </div>

                    {cotaSelecionada && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                            <div
                                role="dialog"
                                aria-modal="true"
                                aria-labelledby="titulo-selecao"
                                className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
                            >
                                <div className="flex items-center justify-between">
                                    <h3
                                        id="titulo-selecao"
                                        className="text-xl font-bold text-gray-900"
                                    >
                                        Finalizar sua seleção
                                    </h3>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setCotaSelecionada("");
                                            setErroPagamento("");
                                        }}
                                        disabled={pagando}
                                        className="rounded-lg px-3 py-2 text-gray-500 hover:bg-gray-100"
                                    >
                                        Fechar
                                    </button>
                                </div>

                                <div className="mt-5 rounded-xl bg-green-50 p-4">
                                    <p className="text-sm text-gray-600">
                                        Cota selecionada
                                    </p>
                                    <p className="mt-1 text-2xl font-bold text-green-900">
                                        Nº {cotaSelecionada}
                                    </p>
                                    <p className="mt-1 text-gray-700">
                                        Valor: <strong>R$ 45,00</strong>
                                    </p>
                                </div>

                                <div className="mt-5 grid gap-4">
                                    <label className="block text-sm font-medium text-gray-700">
                                        Nome completo
                                        <input
                                            type="text"
                                            autoComplete="name"
                                            value={nome}
                                            onChange={(e) => setNome(e.target.value)}
                                            maxLength={120}
                                            required
                                            className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-3"
                                            placeholder="Seu nome completo"
                                        />
                                    </label>

                                    <label className="block text-sm font-medium text-gray-700">
                                        Telefone
                                        <input
                                            type="tel"
                                            autoComplete="tel"
                                            value={telefone}
                                            onChange={(e) => setTelefone(e.target.value)}
                                            maxLength={25}
                                            required
                                            className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-3"
                                            placeholder="(DDD) 99999-9999"
                                        />
                                    </label>

                                    <label className="block text-sm font-medium text-gray-700">
                                        E-mail
                                        <input
                                            type="email"
                                            autoComplete="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            maxLength={254}
                                            required
                                            className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-3"
                                            placeholder="voce@exemplo.com"
                                        />
                                    </label>
                                </div>

                                {erroPagamento && (
                                    <p
                                        role="alert"
                                        className="mt-4 text-sm text-red-700"
                                    >
                                        {erroPagamento}
                                    </p>
                                )}

                                <button
                                    type="button"
                                    onClick={iniciarPagamento}
                                    disabled={
                                        !cotaSelecionada ||
                                        !cotaAtual ||
                                        cotaAtual.status !== "livre" ||
                                        pagando ||
                                        !nome.trim() ||
                                        !telefone.trim() ||
                                        !email.trim()
                                    }
                                    className="mt-6 w-full rounded-lg bg-green-800 px-5 py-3 font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:bg-gray-400"
                                >
                                    {pagando
                                        ? "Conectando ao Mercado Pago..."
                                        : "Continuar para pagamento — R$ 45,00"}
                                </button>

                                <p className="mt-3 text-center text-xs leading-5 text-gray-500">
                                    Ambiente de teste. A cota será reservada no servidor
                                    ao iniciar a compra. O pagamento só será confirmado
                                    após verificação no Mercado Pago.
                                </p>
                            </div>
                        </div>
                    )}

                    <p className="mt-6 border-t border-gray-100 pt-4 text-sm leading-6 text-gray-500">
                        Os indicadores mostram os registros encontrados
                        no banco de dados. Abrir o checkout não comprova
                        uma venda ou pagamento.
                    </p>

                </section>

            </div>

        </section>
    );
}

function Indicador({
    titulo,
    valor,
    cor,
}: {
    titulo: string;
    valor: number;
    cor: string;
}) {
    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className={`text-sm font-medium ${cor}`}>
                {titulo}
            </p>

            <p className={`mt-2 text-3xl font-bold ${cor}`}>
                {valor}
            </p>
        </div>
    );
}


function Legenda({
    cor,
    texto,
}: {
    cor: string;
    texto: string;
}) {
    return (
        <span className="flex items-center gap-2">
            <span className={`h-3 w-3 rounded-sm ${cor}`} />
            {texto}
        </span>
    );
}
