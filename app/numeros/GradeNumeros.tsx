"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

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
    const router = useRouter();
    const [cotas, setCotas] = useState<Cota[]>([]);
    const [erro, setErro] = useState(false);
    const [carregando, setCarregando] = useState(true);
    const [ultimaAtualizacao, setUltimaAtualizacao] = useState("");
    const [cotasSelecionadas, setCotasSelecionadas] = useState<string[]>([]);
    const [administrador, setAdministrador] = useState(false);
    const [verificandoAdministrador, setVerificandoAdministrador] = useState(true);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [mostrarDecisaoSelecao, setMostrarDecisaoSelecao] = useState(false);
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
            if (ativo) void carregarCotas();
        }, 30000);

        return () => {
            ativo = false;
            clearInterval(intervalo);
        };
    }, []);

    useEffect(() => {
        let ativo = true;

        async function verificarAdministrador() {
            try {
                const resposta = await fetch("/api/admin/sessao", {
                    cache: "no-store",
                });

                if (!resposta.ok) {
                    throw new Error("Não foi possível verificar a sessão.");
                }

                const dados: { autenticado: boolean } =
                    await resposta.json();

                if (ativo) {
                    setAdministrador(dados.autenticado);
                }
            } catch (erro) {
                console.error(
                    "Erro ao verificar sessão administrativa:",
                    erro
                );

                if (ativo) {
                    setAdministrador(false);
                }
            } finally {
                if (ativo) {
                    setVerificandoAdministrador(false);
                }
            }
        }

        void verificarAdministrador();

        return () => {
            ativo = false;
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

    const quantidadeSelecionada = cotasSelecionadas.length;

    const totalSelecionado = quantidadeSelecionada * 4500;

    async function iniciarPagamento() {
        setErroPagamento("");

        const numeros = cotasSelecionadas.map(Number);

        if (numeros.length === 0) {
            setErroPagamento("Selecione pelo menos uma cota.");
            return;
        }

        const cotasIndisponiveis = cotas.filter(
            (cota) =>
                cotasSelecionadas.includes(cota.numero) &&
                cota.status !== "livre"
        );

        if (cotasIndisponiveis.length > 0) {
            setErroPagamento(
                "Uma ou mais cotas selecionadas não estão mais disponíveis."
            );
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

        if (administrador) {
            sessionStorage.setItem(
                "um-sonho-admin-venda",
                JSON.stringify({
                    nome: nome.trim(),
                    telefone: telefone.trim(),
                    email: email.trim(),
                    numeros,
                })
            );

            router.push("/admin");
            return;
        }

        try {
            const resposta = await fetch("/api/mercadopago/teste", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ...(numeros.length > 1
                        ? { numeros }
                        : { numero: cotasSelecionadas[0] }),
                    nome: nome.trim(),
                    telefone: telefone.trim(),
                    email: email.trim(),
                }),
            });

            const resultado: ResultadoPagamento = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    resultado.erro ||
                    "Não foi possível iniciar o pagamento."
                );
            }

            const url = resultado.checkoutUrl;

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
                    className="mt-4 rounded-lg bg-[#f7048a] px-6 py-2 text-white transition hover:bg-[#D2006C]"
                >
                    Tentar novamente
                </button>
            </div>
        );
    }

    return (
        <section className="min-h-screen bg-gradient-to-r from-white to-[#FEDFEB] px-4 py-10 font-sans text-gray-900 sm:px-6">
            <div className="mx-auto max-w-6xl">

                <section className="rounded-2xl bg-[#FDF9F7] px-6 py-8 sm:px-8">
                    <p className="font-[Arial] text-[30px] uppercase tracking-wide text-[#D2006C]">
                        Rumo a um sonho.
                    </p>

                    <p className="mt-3 max-w-2xl font-[Arial] text-[30px] uppercase leading-8 text-black">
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

                <section className="mt-8 rounded-2xl border border-[#F3DCE7] bg-[#FFF8FB] p-5 shadow-sm sm:p-8">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <h2 className="text-xl font-bold text-[#352832]">
                            Grade de números
                        </h2>

                        <div className="text-sm sm:text-right">
                            <p className="text-[#756570]">
                                Consulta realizada:{" "}
                                {ultimaAtualizacao || "—"}
                            </p>

                            <div className="mt-4 flex flex-wrap items-center gap-3 sm:justify-end">
                                <button
                                    type="button"
                                    disabled={carregando}
                                    onClick={() => window.location.reload()}
                                    className="inline-flex items-center justify-center rounded-xl bg-[#D2006C] px-7 py-3.5 text-base font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#ff0077] hover:shadow-lg active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Atualizar números
                                </button>

                                <button
                                    type="button"
                                    onClick={() => router.push("/minhas-cotas")}
                                    className="inline-flex items-center justify-center rounded-xl border border-[#D2006C] bg-white px-6 py-3.5 text-base font-semibold text-[#D2006C] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#FCEAF2] active:translate-y-0"
                                >
                                    Consultar minhas cotas
                                </button>
                            </div>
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

                    <div className="mt-4 flex flex-wrap gap-4 text-sm text-[#352832]">
                        <Legenda cor="bg-green-500" texto="Livre" />
                        <Legenda cor="bg-yellow-400" texto="Reservada" />
                        <Legenda cor="bg-blue-500" texto="Paga" />
                    </div>

                    <div className="mt-6 grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12">
                        {cotas.map((cota) => {
                            const selecionada =
                                cotasSelecionadas.includes(cota.numero);

                            const livre = cota.status === "livre";

                            return (
                                <button
                                    key={cota.numero}
                                    type="button"
                                    disabled={!livre || pagando}
                                    onClick={() => {
                                        setCotasSelecionadas((anteriores) =>
                                            selecionada
                                                ? anteriores.filter(
                                                    (numero) => numero !== cota.numero
                                                )
                                                : [...anteriores, cota.numero]
                                        );

                                        if (!selecionada) {
                                            setMostrarDecisaoSelecao(true);
                                        }

                                        setErroPagamento("");
                                    }}
                                    aria-pressed={selecionada}
                                    title={`Número ${cota.numero} — ${cota.status}`}
                                    className={`rounded-lg border px-1 py-3 text-center text-xs font-semibold transition sm:text-sm ${
                                        selecionada
                                            ? "border-[#D2006C] bg-[#A94F7E] text-white ring-2 ring-pink-200"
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

                    {/* Janela: continuar comprando ou finalizar */}
                    {mostrarDecisaoSelecao && cotasSelecionadas.length > 0 && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                            <div
                                role="dialog"
                                aria-modal="true"
                                className="w-full max-w-md rounded-2xl border border-[#F3DCE7] bg-[#FFF8FB] p-6 shadow-2xl"
                            >
                                <h3 className="text-xl font-bold text-[#352832]">
                                    Cota adicionada!
                                </h3>

                                <p className="mt-3 text-[#756570]">
                                    Você selecionou {quantidadeSelecionada}{" "}
                                    {quantidadeSelecionada === 1 ? "cota" : "cotas"}.
                                </p>

                                <p className="mt-1 font-semibold text-[#D2006C]">
                                    Total:{" "}
                                    {(totalSelecionado / 100).toLocaleString("pt-BR", {
                                        style: "currency",
                                        currency: "BRL",
                                    })}
                                </p>

                                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                                    <button
                                        type="button"
                                        onClick={() => setMostrarDecisaoSelecao(false)}
                                        className="rounded-xl border border-[#D2006C] px-4 py-3 font-semibold text-[#D2006C] hover:bg-[#FCEAF2]"
                                    >
                                        Continuar comprando
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMostrarDecisaoSelecao(false);
                                            setMostrarFormulario(true);
                                        }}
                                        className="rounded-xl bg-[#D2006C] px-4 py-3 font-semibold text-white hover:bg-[#B8005D]"
                                    >
                                        Finalizar seleção
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Botão inferior para finalizar a seleção */}
                    {cotasSelecionadas.length > 0 && (
                        <div className="fixed bottom-5 left-0 z-40 w-full px-4">
                            <div className="mx-auto max-w-lg">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMostrarDecisaoSelecao(false);
                                        setMostrarFormulario(true);
                                    }}
                                    className="w-full rounded-xl bg-[#A94F7E] px-6 py-4 font-bold text-white shadow-xl transition hover:bg-[#D2006C]"
                                >
                                    Finalizar — {quantidadeSelecionada}{" "}
                                    {quantidadeSelecionada === 1 ? "cota" : "cotas"} —{" "}
                                    {(totalSelecionado / 100).toLocaleString("pt-BR", {
                                        style: "currency",
                                        currency: "BRL",
                                    })}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Formulário de finalização */}
                    {cotasSelecionadas.length > 0 && mostrarFormulario && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                            <div
                                role="dialog"
                                aria-modal="true"
                                aria-labelledby="titulo-selecao"
                                className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#F3DCE7] bg-[#FFF8FB] p-6 shadow-2xl sm:p-8"
                            >
                                <div className="flex items-center justify-between">
                                    <h3
                                        id="titulo-selecao"
                                        className="text-xl font-bold text-[#352832]"
                                    >
                                        Finalizar sua seleção
                                    </h3>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMostrarFormulario(false);
                                            setErroPagamento("");
                                        }}
                                        disabled={pagando}
                                        className="rounded-lg px-3 py-2 text-[#756570] transition hover:bg-[#FADADD] hover:text-[#D2006C]"
                                    >
                                        Fechar
                                    </button>
                                </div>

                                <div className="mt-5 rounded-xl border border-[#F3DCE7] bg-white p-4">
                                    <p className="text-sm text-[#756570]">
                                        {quantidadeSelecionada === 1
                                            ? "Cota selecionada"
                                            : "Cotas selecionadas"}
                                    </p>

                                    <p className="mt-1 text-2xl font-bold text-[#D2006C]">
                                        {cotasSelecionadas
                                            .map((numero) => `Nº ${numero}`)
                                            .join(", ")}
                                    </p>

                                    <p className="mt-2 text-[#352832]">
                                        Quantidade:{" "}
                                        <strong>{quantidadeSelecionada}</strong>
                                    </p>

                                    <p className="mt-1 text-[#352832]">
                                        Valor total:{" "}
                                        <strong>
                                            {(totalSelecionado / 100).toLocaleString("pt-BR", {
                                                style: "currency",
                                                currency: "BRL",
                                            })}
                                        </strong>
                                    </p>
                                </div>

                                <div className="mt-5 grid gap-4">
                                    <label className="block text-sm font-medium text-[#756570]">
                                        Nome completo
                                        <input
                                            type="text"
                                            autoComplete="name"
                                            value={nome}
                                            onChange={(e) => setNome(e.target.value)}
                                            maxLength={120}
                                            required
                                            className="mt-1 w-full rounded-lg border border-[#F3DCE7] bg-white px-3 py-3 text-[#352832] outline-none transition placeholder:text-gray-400 focus:border-[#D2006C] focus:ring-2 focus:ring-pink-200"
                                            placeholder="Seu nome completo"
                                        />
                                    </label>

                                    <label className="block text-sm font-medium text-[#756570]">
                                        Telefone
                                        <input
                                            type="tel"
                                            autoComplete="tel"
                                            value={telefone}
                                            onChange={(e) => setTelefone(e.target.value)}
                                            maxLength={25}
                                            required
                                            className="mt-1 w-full rounded-lg border border-[#F3DCE7] bg-white px-3 py-3 text-[#352832] outline-none transition placeholder:text-gray-400 focus:border-[#D2006C] focus:ring-2 focus:ring-pink-200"
                                            placeholder="(DDD) 99999-9999"
                                        />
                                    </label>

                                    <label className="block text-sm font-medium text-[#756570]">
                                        E-mail
                                        <input
                                            type="email"
                                            autoComplete="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            maxLength={254}
                                            required
                                            className="mt-1 w-full rounded-lg border border-[#F3DCE7] bg-white px-3 py-3 text-[#352832] outline-none transition placeholder:text-gray-400 focus:border-[#D2006C] focus:ring-2 focus:ring-pink-200"
                                            placeholder="voce@exemplo.com"
                                        />
                                    </label>
                                </div>

                                {erroPagamento && (
                                    <p
                                        role="alert"
                                        className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                                    >
                                        {erroPagamento}
                                    </p>
                                )}

                                <button
                                    type="button"
                                    onClick={iniciarPagamento}
                                    disabled={
                                        verificandoAdministrador ||
                                        cotasSelecionadas.length === 0 ||
                                        cotasSelecionadas.some(
                                            (numero) =>
                                                cotas.find(
                                                    (cota) => cota.numero === numero
                                                )?.status !== "livre"
                                        ) ||
                                        pagando ||
                                        !nome.trim() ||
                                        !telefone.trim() ||
                                        !email.trim()
                                    }
                                    className="mt-6 w-full rounded-lg bg-[#A94F7E] px-5 py-3 font-semibold text-white transition hover:bg-[#D2006C] disabled:cursor-not-allowed disabled:bg-gray-400"
                                >
                                    {pagando
                                        ? "Processando..."
                                        : administrador
                                            ? `Voltar ao painel para finalizar — ${(totalSelecionado / 100).toLocaleString("pt-BR", {
                                                style: "currency",
                                                currency: "BRL",
                                            })}`
                                            : `Continuar para pagamento — ${(totalSelecionado / 100).toLocaleString("pt-BR", {
                                                style: "currency",
                                                currency: "BRL",
                                            })}`}
                                </button>
                            </div>
                        </div>
                    )}

                    <p className="mt-6 border-t border-[#F3DCE7] pt-4 text-sm leading-6 text-[#756570]">
                        Os indicadores mostram os registros encontrados
                        no banco de dados. Abrir o checkout não comprova
                        uma venda ou pagamento.
                    </p>
                </section>
            </div>

            <section className="rodape mt-10 w-full">
                <footer className="w-full bg-[#fdf9f7] px-5 py-8 text-center text-sm">
                    <p className="font-serif text-xl font-bold text-[#f51b91]">
                        Um Sonho por um Sonho
                    </p>
                </footer>
            </section>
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
        <div className="rounded-xl border border-[#F3DCE7] bg-white p-5 shadow-sm">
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