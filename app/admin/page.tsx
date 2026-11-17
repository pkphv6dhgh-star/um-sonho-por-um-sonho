
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { verificarSessaoAdmin } from "@/lib/admin-session";
import BotaoSair from "./BotaoSair";
import RegistrarVendas from "./RegistrarVendas";
import Link from "next/link";
import ConsultarCompras from "./ConsultarCompras";

async function ConteudoAdmin() {
  const autenticado = await verificarSessaoAdmin();

  if (!autenticado) {
    redirect("/admin/login");
  }

  return (
    <main className="min-h-screen bg-[#FADADD] px-5 py-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#A94F7E]">
              Painel administrativo
            </h1>

            <p className="mt-2 text-sm text-[#756570]">
              Um Sonho por um Sonho
            </p>
          </div>

          <BotaoSair />
        </header>

        <section className="rounded-2xl border border-[#F3DCE7] bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-[#352832]">
            Bem-vindo à administração
          </h2>

          <p className="mt-3 text-[#756570]">
            Acesso administrativo autenticado.
          </p>
          <Link
            href="/numeros"
            className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#A94F7E] px-6 py-3 font-semibold text-white transition hover:bg-[#913D69]"
          >
            Escolher cotas
          </Link>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-[#F3DCE7] p-5">
              <h3 className="font-semibold text-[#A94F7E]">
                Registrar vendas
              </h3>

              <p className="mt-2 text-sm text-[#756570]">
                Registrar vendas presenciais demonstrativas e pagamentos em dinheiro simulados.
              </p>
            </div>

            <div className="rounded-xl border border-[#F3DCE7] p-5">
              <h3 className="font-semibold text-[#A94F7E]">
                Consultar cotas
              </h3>

              <p className="mt-2 text-sm text-[#756570]">
                Consultar os números e seus respectivos status.
              </p>
            </div>

            <div className="rounded-xl border border-[#F3DCE7] p-5">
              <h3 className="font-semibold text-[#A94F7E]">
                Histórico
              </h3>

              <p className="mt-2 text-sm text-[#756570]">
                Consultar os registros administrativos.
              </p>
            </div>
          </div>
        </section>

        <RegistrarVendas />
        <ConsultarCompras />

      </div>
    </main>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#FADADD]">
          <p className="text-[#756570]">Verificando acesso...</p>
        </main>
      }
    >
      <ConteudoAdmin />
    </Suspense>
  );
}
