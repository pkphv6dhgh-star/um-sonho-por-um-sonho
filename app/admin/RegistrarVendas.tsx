
"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";

interface ResultadoVenda {
    sucesso: boolean;
    quantidade: number;
    numeros: number[];
    valor_unitario_centavos: number;
    total_centavos: number;
}

interface DadosVendaInicial {
    nome: string;
    telefone: string;
    email: string;
    numeros: number[];
}

const CHAVE_STORAGE = "um-sonho-admin-venda";

function assinarArmazenamento(callback: () => void) {
    window.addEventListener("storage", callback);

    return () => {
        window.removeEventListener("storage", callback);
    };
}

function obterDadosArmazenados() {
    return sessionStorage.getItem(CHAVE_STORAGE);
}

function obterDadosServidor() {
    return null;
}

function validarDadosVenda(valor: string | null): DadosVendaInicial | null {
    if (!valor) return null;

    try {
        const dados: unknown = JSON.parse(valor);

        if (typeof dados !== "object" || dados === null) {
            return null;
        }

        const registro = dados as Record<string, unknown>;

        if (
            typeof registro.nome !== "string" ||
            typeof registro.telefone !== "string" ||
            typeof registro.email !== "string" ||
            !Array.isArray(registro.numeros) ||
            registro.numeros.length === 0 ||
            !registro.numeros.every(
                (numero) =>
                    typeof numero === "number" &&
                    Number.isInteger(numero) &&
                    numero >= 1 &&
                    numero <= 9999
            )
        ) {
            return null;
        }

        return {
            nome: registro.nome,
            telefone: registro.telefone,
            email: registro.email,
            numeros: registro.numeros as number[],
        };
    } catch {
        return null;
    }
}

export default function RegistrarVendas() {
    const dadosSalvos = useSyncExternalStore(
        assinarArmazenamento,
        obterDadosArmazenados,
        obterDadosServidor
    );

    const dados = validarDadosVenda(dadosSalvos);

    if (!dados) {
        return null;
    }

    return <FormularioVenda key={dadosSalvos} dados={dados} />;
}

function FormularioVenda({ dados }: { dados: DadosVendaInicial }) {
    const [nome, setNome] = useState(dados.nome);
    const [telefone, setTelefone] = useState(dados.telefone);
    const [email, setEmail] = useState(dados.email);

    const [numerosTexto, setNumerosTexto] = useState(
        dados.numeros
            .map((numero) => String(numero).padStart(4, "0"))
            .join(", ")
    );

    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState("");
    const [resultado, setResultado] = useState<ResultadoVenda | null>(null);

    async function registrarVenda(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setErro("");
        setResultado(null);

        const partes = numerosTexto.split(",");

        if (
            partes.length === 0 ||
            partes.some((parte) => !/^\s*\d{1,4}\s*$/.test(parte))
        ) {
            setErro(
                "Informe os números separados por vírgula. Exemplo: 0001, 0002."
            );
            return;
        }

        const numeros = partes.map((parte) => Number(parte.trim()));

        if (new Set(numeros).size !== numeros.length) {
            setErro("Você informou números repetidos.");
            return;
        }

        setCarregando(true);

        try {
            const resposta = await fetch("/api/admin/vendas-presenciais", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    nome,
                    telefone,
                    email,
                    numeros,
                }),
            });

            const dadosResposta = await resposta.json();

            if (!resposta.ok) {
                setErro(
                    dadosResposta.erro ||
                        "Não foi possível registrar a venda."
                );
                return;
            }

            setResultado(dadosResposta.resultado);

            sessionStorage.removeItem(CHAVE_STORAGE);

            setNome("");
            setTelefone("");
            setEmail("");
            setNumerosTexto("");

            setTimeout(() => {
                window.location.reload();
            }, 3000);
        } catch {
            setErro("Não foi possível conectar ao servidor.");
        } finally {
            setCarregando(false);
        }
    }

    const formatarMoeda = (centavos: number) =>
        new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL",
        }).format(centavos / 100);

    return (
        <section className="mt-8 rounded-2xl border border-[#F3DCE7] bg-white p-6 shadow-sm">
            <div className="mb-6">
                <h2 className="font-serif text-2xl font-bold text-[#A94F7E]">
                    Registrar venda presencial
                </h2>

                <p className="mt-2 text-sm text-[#756570]">
                    Cadastre o participante e registre as cotas selecionadas.
                </p>
            </div>

            <form onSubmit={registrarVenda} className="space-y-5">
                <div>
                    <label className="mb-2 block text-sm font-medium text-[#352832]">
                        Nome completo
                    </label>

                    <input
                        type="text"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        maxLength={150}
                        required
                        placeholder="Nome do participante"
                        className="w-full rounded-xl border border-[#E8D6DF] px-4 py-3 text-sm outline-none focus:border-[#A94F7E]"
                    />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-[#352832]">
                            Telefone
                        </label>

                        <input
                            type="tel"
                            value={telefone}
                            onChange={(e) => setTelefone(e.target.value)}
                            maxLength={30}
                            required
                            placeholder="(00) 00000-0000"
                            className="w-full rounded-xl border border-[#E8D6DF] px-4 py-3 text-sm outline-none focus:border-[#A94F7E]"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-[#352832]">
                            E-mail
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            maxLength={254}
                            required
                            placeholder="email@exemplo.com"
                            className="w-full rounded-xl border border-[#E8D6DF] px-4 py-3 text-sm outline-none focus:border-[#A94F7E]"
                        />
                    </div>
                </div>

                <div>
                    <label className="mb-2 block text-sm font-medium text-[#352832]">
                        Números das cotas
                    </label>

                    <input
                        type="text"
                        value={numerosTexto}
                        onChange={(e) => setNumerosTexto(e.target.value)}
                        required
                        placeholder="0001, 0002, 0003"
                        className="w-full rounded-xl border border-[#E8D6DF] px-4 py-3 text-sm outline-none focus:border-[#A94F7E]"
                    />

                    <p className="mt-2 text-xs text-[#756570]">
                        Separe os números por vírgula. Exemplo: 0001, 0015, 0250.
                    </p>
                </div>

                {erro && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {erro}
                    </div>
                )}

                {resultado && (
                    <div className="rounded-xl border border-green-200 bg-green-50 p-5">
                        <h3 className="font-semibold text-green-800">
                            Venda demonstrativa registrada!
                        </h3>

                        <p className="mt-2 text-sm text-green-800">
                            Quantidade de cotas: {resultado.quantidade}
                        </p>

                        <p className="mt-1 text-sm text-green-800">
                            Números:{" "}
                            {resultado.numeros
                                .map((numero) =>
                                    String(numero).padStart(4, "0")
                                )
                                .join(", ")}
                        </p>

                        <p className="mt-3 text-lg font-bold text-green-800">
                            Total: {formatarMoeda(resultado.total_centavos)}
                        </p>

                        <p className="mt-2 text-xs text-green-700">
                            Atualizando a página...
                        </p>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={carregando || resultado !== null}
                    className="w-full rounded-xl bg-[#A94F7E] px-6 py-3 font-semibold text-white transition hover:bg-[#913D69] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                    {carregando ? "Registrando..." : "Registrar venda"}
                </button>
            </form>
        </section>
    );
}
