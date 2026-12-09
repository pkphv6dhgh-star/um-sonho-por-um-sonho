export const instant = false;
import { pool } from "@/lib/db";

export default async function Transparencia() {
  let cotas: { numero: number; status: string }[] = [];

  try {
    const resultado = await pool.query<{
      numero: number;
      status: string;
    }>(
      "SELECT numero, status FROM public.raffle_numbers ORDER BY numero"
    );

    cotas = resultado.rows;
  } catch (erro) {
    console.error("Erro ao consultar cotas:", erro);

    return (
      <main className="min-h-screen bg-gray-50 px-6 py-12 text-gray-900">
        <div className="mx-auto max-w-4xl rounded-2xl bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-bold">
            Transparência da campanha
          </h1>

          <p className="mt-4 text-red-700">
            Não foi possível consultar os indicadores. Tente novamente mais tarde.
          </p>
        </div>
      </main>
    );
  }

  const total = cotas.length;
  const livres = cotas.filter((cota) => cota.status === "livre").length;
  const reservadas = cotas.filter(
    (cota) => cota.status === "reservada"
  ).length;
  const pagas = cotas.filter((cota) => cota.status === "paga").length;
  const percentualVendido = total > 0 ? (pagas / total) * 100 : 0;

  const valorCota = 45;
  const totalArrecadado = pagas * valorCota;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 text-gray-900 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <section className="rounded-2xl bg-[#FAF7F2] px-6 py-8 text-white sm:px-8">


          <h1 className="mt-3 text-3xl font-normal sm:text-4xl text-[#FF3F9A]">
            Transparência
          </h1>

          <p className="mt-3 max-w-2xl font-serif leading-7 text-black text-[40px]">
            Todos os números, à vista de todos
          </p>
          <p className="mt-3 max-w-2xl leading-7 text-[black]">
            Esta página é pública e atualiza em tempo real. Qualquer pessoa pode conferir quais
            cotas já foram pagas e quais estão reservadas — sem login e
            sem exibir dados pessoais de ninguém.
          </p>

        </section>

        <section className="mt-8">
          <h2 className="text-xl font-bold">Situação das cotas</h2>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <div className="rounded-xl border-[0.01px] border-[#D2006a] bg-white p-5 shadow-sm">
              <p className="text-sm text-[#D2006C]">Total cadastrado</p>
              <p className="mt-2 text-3xl  text-[#D2006C] font-bold">{total}</p>
            </div>

            <div className="rounded-xl border border-green-200 bg-green-50 p-5">
              <p className="text-sm text-green-800">Livres</p>
              <p className="mt-2 text-3xl font-bold text-green-900">
                {livres}
              </p>
            </div>

            <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-5">
              <p className="text-sm text-yellow-800">Reservadas</p>
              <p className="mt-2 text-3xl font-bold text-yellow-900">
                {reservadas}
              </p>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50 p-5">
              <p className="text-sm text-blue-800">Pagas</p>
              <p className="mt-2 text-3xl font-bold text-blue-900">
                {pagas}
              </p>

            </div>

            <div className="rounded-xl border border-pink-200 bg-pink-50 p-3">
              <p className="text-xs text-[#D2006C] whitespace-nowrap">
                Total arrecadado
              </p>

              <p className="mt-2 text-xl font-bold text-[#D2006C] whitespace-nowrap">
                {totalArrecadado.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
              </p>
            </div>
          </div>
        </section>







        <div className="mt-6 rounded-2xl border border-pink-200 bg-white p-6 shadow-sm">



          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-[#D2006C]">
              Progresso das cotas
            </h2>

            <span className="text-lg font-bold text-[#D2006C]">
              {percentualVendido.toFixed(1)}%
            </span>
          </div>

          <p className="mt-3 text-sm text-gray-600">
            {pagas} de {total} cotas marcadas como pagas
          </p>

          <div
            className="mt-4 h-5 w-full overflow-hidden rounded-full bg-pink-100"
            role="progressbar"
            aria-label="Percentual de cotas marcadas como pagas"
            aria-valuenow={percentualVendido}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-[#D2006C] transition-all duration-700"
              style={{ width: `${percentualVendido}%` }}
            />
          </div>

          <p className="mt-3 text-sm text-gray-500">
            {livres} cotas livres e {reservadas} reservadas.
          </p>

        </div>

      </div>

      <section className="rodaoe mt-10 w-full">

        {/* RODAPÉ */}
        <footer className="w-full bg-[#fdf9f7] px-5 py-8 text-center text-sm">
          <p className="font-serif text-xl font-bold text-[#f51b91]">
            Um Sonho por um Sonho
          </p>
        </footer>

      </section>


    </main>
  );
}
