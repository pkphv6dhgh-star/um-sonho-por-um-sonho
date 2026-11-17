
"use client";

import { useEffect, useState, type FormEvent } from "react";

interface ResultadoVenda {
    sucesso: boolean;
    quantidade: number;
    numeros: number[];
    valor_unitario_centavos: number;
    total_centavos: number;
}

export default function RegistrarVendas() {
    const [nome, setNome] = useState("");
    const [telefone, setTelefone] = useState("");
    const [email, setEmail] = useState("");
    const [numerosTexto, setNumerosTexto] = useState("");

    useEffect(() => {
        const dadosSalvos = sessionStorage.getItem("um-sonho-admin-venda");

        if (!dadosSalvos) return;

        try {
            const dados = JSON.parse(dadosSalvos);

            setNome(dados.nome || "");
            setTelefone(dados.telefone || "");
            setEmail(dados.email || "");

            if (Array.isArray(dados.numeros)) {
                setNumerosTexto(
                    dados.numeros
                        .map((numero: number) => String(numero).padStart(4, "0"))
                        .join(", ")
                );
            }
        } catch {
            sessionStorage.removeItem("um-sonho-admin-venda");
        }
    }, []);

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
            setErro("Informe os números separados por vírgula. Exemplo: 0001, 0002.");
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

            const dados = await resposta.json();

            if (!resposta.ok) {
                setErro(dados.erro || "Não foi possível registrar a venda.");
                return;
            }

            setResultado(dados.resultado);

            sessionStorage.removeItem("um-sonho-admin-venda");

            setNome("");
            setTelefone("");
            setEmail("");
            setNumerosTexto("");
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

            <div className="mb-6 rounded-xl border border-[#F3DCE7] bg-[#FFF8FA] p-4">
                <p className="text-sm font-semibold text-[#A94F7E]">
                    Ambiente demonstrativo
                </p>

                <p className="mt-1 text-sm text-[#756570]">
                    Pagamento em dinheiro simulado. Valor por cota: R$ 45,00.
                    Nenhuma transação financeira real será realizada.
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
                                .map((numero) => String(numero).padStart(4, "0"))
                                .join(", ")}
                        </p>

                        <p className="mt-3 text-lg font-bold text-green-800">
                            Total: {formatarMoeda(resultado.total_centavos)}
                        </p>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={carregando}
                    className="w-full rounded-xl bg-[#A94F7E] px-6 py-3 font-semibold text-white transition hover:bg-[#913D69] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                    {carregando ? "Registrando..." : "Registrar venda de teste"}
                </button>
            </form>
        </section>
    );
}
