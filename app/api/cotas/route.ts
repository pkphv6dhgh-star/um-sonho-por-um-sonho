
import { NextResponse, connection } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
    await connection();

    try {
        const resultado = await pool.query<{
            numero: number;
            status: string;
        }>(
            "SELECT numero, status FROM public.raffle_numbers ORDER BY numero ASC"
        );

        const cotas = resultado.rows.map((cota) => ({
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
            },
            {
                headers: {
                    "Cache-Control": "no-store",
                },
            }
        );
    } catch (erro) {
        console.error("Erro ao consultar cotas no PostgreSQL:", erro);

        return NextResponse.json(
            { mensagem: "Não foi possível consultar as cotas." },
            { status: 500 }
        );
    }
}