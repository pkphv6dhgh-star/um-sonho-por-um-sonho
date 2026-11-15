
import { NextResponse, connection } from "next/server";
import { supabase } from "@/lib/supabase";


export async function GET() {
    await connection();
    try {
            const { data: liberadas, error: erroExpiracao } =
            await supabase.rpc("expirar_reservas_cotas");

        if (erroExpiracao) {
            console.error(
                "Erro ao expirar reservas:",
                erroExpiracao
            );

            return NextResponse.json(
                { mensagem: "Não foi possível atualizar as reservas." },
                { status: 500 }
            );
        }

        // 2. Consultar as cotas atualizadas.
        const { data, error } = await supabase
            .from("raffle_numbers")
            .select("numero, status")
            .order("numero", { ascending: true });

        if (error) {
            console.error("Erro ao consultar cotas:", error);

            return NextResponse.json(
                { mensagem: "Não foi possível consultar as cotas." },
                { status: 500 }
            );
        }

        const cotas = (data ?? []).map((cota) => ({
            ...cota,
            numero: String(cota.numero).padStart(4, "0"),
        }));

        return NextResponse.json(
            {
                total: cotas.length,
                livres: cotas.filter(
                    (cota) => cota.status === "livre"
                ).length,
                reservadas: cotas.filter(
                    (cota) => cota.status === "reservada"
                ).length,
                pagas: cotas.filter(
                    (cota) => cota.status === "paga"
                ).length,
                cotas,
                reservasLiberadas: liberadas ?? 0,
            },
            {
                headers: {
                    "Cache-Control": "no-store",
                },
            }
        );
    } catch (erro) {
        console.error("Erro inesperado na API de cotas:", erro);

        return NextResponse.json(
            { mensagem: "Erro interno ao consultar cotas." },
            { status: 500 }
        );
    }
}
