
import { NextResponse } from "next/server";
import { verificarSessaoAdmin } from "@/lib/admin-session";

export async function GET() {
  try {
    const autenticado = await verificarSessaoAdmin();

    return NextResponse.json(
      { autenticado },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { autenticado: false },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
