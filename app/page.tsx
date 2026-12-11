
import Image from "next/image";
import Link from "next/link";
import { pool } from "@/lib/db";

export const instant = false;

export default async function Home() {
  let cotas: { numero: number; status: string }[] = [];
  let erroConsulta = false;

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
    erroConsulta = true;
  }

  const total = cotas.length;
  const livres = cotas.filter((cota) => cota.status === "livre").length;
  const reservadas = cotas.filter((cota) => cota.status === "reservada").length;
  const pagas = cotas.filter((cota) => cota.status === "paga").length;

  const percentualVendido = total > 0 ? (pagas / total) * 100 : 0;

  return (
    <main className="min-h-screen overflow-hidden bg-[#fff8fb] text-[#29202a]">

      {/* DESTAQUE PRINCIPAL */}
      <section className="relative overflow-hidden bg-[linear-gradient(120deg,#fce4ef_0%,#fff5fa_50%,#ffffff_100%)]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:min-h-[680px] lg:grid-cols-2 lg:gap-16 lg:py-20">

          {/* CONTEÚDO PRINCIPAL */}
          <div className="order-2 lg:order-1">

            <span className="inline-flex items-center rounded-full border border-[#f3c5db] bg-white/80 px-5 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#d2006c] shadow-sm">
              Ação Felipe & Daniele
            </span>

            <h1 className="mt-7 font-serif text-5xl font-normal leading-[1.08] tracking-tight text-[#29202a] sm:text-6xl lg:text-7xl">
              Uma clássica.
              <span className="mt-2 block text-[#e52b87]">
                Dois grandes prêmios.
              </span>
              <span className="mt-2 block">
                Um sonho em movimento!
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-8 text-[#665560]">
              Concorra a uma{" "}
              <strong className="font-bold text-[#29202a]">
                Yamaha DT 200, ano 1991
              </strong>{" "}
              ou escolha{" "}
              <strong className="font-bold text-[#d2006c]">
                R$ 10.000,00 em dinheiro via PIX.
              </strong>
            </p>

            <p className="mt-4 max-w-xl text-base leading-8 text-[#806f79]">
              Faça parte dessa história e ajude a transformar um sonho de
              intercâmbio em realidade.
            </p>

            {/* VALOR DA COTA */}
            <div className="mt-8 inline-flex flex-col rounded-2xl border border-[#f3c5db] bg-white px-9 py-5 shadow-lg shadow-pink-200/30 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#927e89]">
                Participe por apenas
              </span>

              <span className="mt-1 font-serif text-5xl font-bold text-[#d2006c]">
                R$ 45,00
              </span>

              <span className="mt-1 text-sm text-[#927e89]">
                por cota
              </span>
            </div>

            {/* BOTÕES */}
            <div className="mt-9 flex flex-wrap gap-4">

              <Link
                href="/numeros"
                className="inline-flex items-center justify-center gap-3 rounded-full bg-[#e52b87] px-8 py-4 text-sm font-bold text-white shadow-lg shadow-pink-200/60 transition duration-300 hover:-translate-y-1 hover:bg-[#d2006c] hover:shadow-xl"
              >
                Conhecer e participar
                <span className="text-xl">→</span>
              </Link>

              <Link
                href="/transparencia"
                className="inline-flex items-center justify-center rounded-full border border-[#e8b5cd] bg-white/80 px-8 py-4 text-sm font-bold text-[#9c3569] transition duration-300 hover:-translate-y-1 hover:border-[#d2006c] hover:bg-white"
              >
                Ver transparência
              </Link>

            </div>
          </div>

          {/* FOTO PRINCIPAL DA MOTO */}
          <div className="order-1 lg:order-2">
            <div className="relative overflow-hidden rounded-[2rem] border-[6px] border-white shadow-2xl shadow-pink-300/40">
              <Image
                src="/DT200-nova.jpeg"
                alt="Motocicleta Yamaha DT 200 ao pôr do sol"
                width={1200}
                height={1600}
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="h-[420px] w-full object-cover object-center transition duration-700 hover:scale-[1.02] sm:h-[550px]"
              />
            </div>
          </div>

        </div>
      </section>

      {/* APRESENTAÇÃO DA PROPOSTA */}
      <section className="bg-white px-5 py-20 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-6xl">

          {/* TEXTO DE APRESENTAÇÃO */}
          <div className="mx-auto max-w-3xl text-center">

            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#d2006c]">
              Por trás da campanha
            </span>

            <h2 className="mt-5 font-serif text-4xl font-normal leading-tight text-[#29202a] sm:text-5xl">
              Sua <span className="text-[#e52b87]">cota</span> ajuda a colocar
              um <span className="text-[#e52b87]">sonho</span> no mapa.
            </h2>

            <div className="mx-auto mt-7 max-w-2xl space-y-5 text-base leading-8 text-[#756570]">
              <p>
                Todo sonho tem um ponto de partida. O nosso começa aqui.
              </p>

              <p>
                Esta campanha nasceu de um sonho: viver uma experiência de
                intercâmbio, conhecer novas culturas, ampliar horizontes e
                construir novas oportunidades.
              </p>

              <p>
                Mas toda grande jornada precisa de pessoas que acreditem nela.
                Cada cota adquirida representa um passo a mais nessa caminhada.
              </p>

              <p>
                E para tornar essa história ainda mais especial, preparamos
                um prêmio à altura: uma clássica Yamaha DT 200, ano 1991,
                cuidadosamente restaurada, ou R$ 10.000,00 em dinheiro.
                A escolha será do ganhador!
              </p>
            </div>

          </div>

          {/* FOTO E INFORMAÇÕES LADO A LADO */}
          <div className="mt-16 grid items-stretch gap-8 md:grid-cols-2">

            {/* FOTO DA MOTOCICLETA */}
            <div className="relative min-h-[420px] overflow-hidden rounded-[2rem] border-[5px] border-[#fff1f7] shadow-xl shadow-pink-200/30">

              <Image
                src="/DT200-nova.jpeg"
                alt="Motocicleta Yamaha DT 200 1991"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover object-center transition duration-700 hover:scale-[1.03]"
              />

            </div>

            {/* INFORMAÇÕES DA MOTOCICLETA */}
            <div className="flex flex-col justify-center rounded-[2rem] border border-[#f4d5e3] bg-[#fff8fb] p-7 shadow-lg shadow-pink-100/40 sm:p-9">

              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#d2006c]">
                Conheça o prêmio
              </span>

              <h3 className="mt-5 font-serif text-3xl font-normal leading-tight text-[#29202a] sm:text-4xl">
                Yamaha DT 200 ou{" "}
                <span className="block mt-2 font-semibold text-[#d2006c]">
                  R$ 10.000,00
                </span>
              </h3>

              <p className="mt-5 text-base leading-8 text-[#756570]">
                Uma clássica de 1991, reformada do zero, com documentação
                em dia e transferência sem pendências. Uma máquina que
                volta às ruas em estado de exposição.
              </p>

              {/* CARACTERÍSTICAS */}
              <div className="mt-8 space-y-4">

                {[
                  ["Modelo", "Yamaha DT 200"],
                  ["Ano", "1991"],
                  ["Tipo", "Moto de rua · Clássica"],
                  ["Documentação", "Em dia, sem pendências"],
                  ["Reforma", "Conforme padrão de fábrica"],
                  ["Investimento", "+ R$ 25.000,00"],
                ].map(([titulo, valor]) => (
                  <div
                    key={titulo}
                    className="flex flex-col justify-between gap-1 border-b border-[#f1dce6] pb-3 sm:flex-row sm:gap-4"
                  >
                    <span className="text-sm font-semibold text-[#927e89]">
                      {titulo}
                    </span>

                    <span className="text-sm font-bold text-[#40313d] sm:text-right">
                      {valor}
                    </span>
                  </div>
                ))}

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* PROGRESSO DAS COTAS */}
      <section className="bg-[#fff8fb] px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-6xl">

          <div className="mb-10 text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#d2006c]">
              Acompanhe a campanha
            </span>

            <h2 className="mt-4 font-serif text-3xl font-normal text-[#29202a] sm:text-4xl">
              Transparência em cada etapa
            </h2>

            <p className="mt-3 text-sm leading-7 text-[#927e89]">
              Acompanhe em tempo real a situação das cotas.
            </p>
          </div>

          {erroConsulta ? (
            <div className="rounded-[2rem] border border-[#f1c9dc] bg-white p-8 text-center shadow-lg shadow-pink-100/40">
              <p className="text-sm text-[#756570]">
                Não foi possível consultar o progresso das cotas no momento.
              </p>
            </div>
          ) : (
            <div className="rounded-[2rem] border border-[#f1d2e0] bg-white p-7 shadow-xl shadow-pink-100/40 sm:p-10">

              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#927e89]">
                    Progresso das cotas
                  </span>

                  <h3 className="mt-2 font-serif text-3xl font-normal text-[#29202a]">
                    A campanha está avançando!
                  </h3>
                </div>

                <span className="font-serif text-3xl font-bold text-[#d2006c] sm:text-4xl">
                  {percentualVendido.toFixed(1)}%
                </span>
              </div>

              <p className="mt-5 text-sm text-[#756570]">
                {pagas} de {total} cotas marcadas como pagas
              </p>

              <div
                className="mt-4 h-5 w-full overflow-hidden rounded-full bg-[#fce4ef]"
                role="progressbar"
                aria-label="Percentual de cotas marcadas como pagas"
                aria-valuenow={percentualVendido}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#f58bb8] to-[#d2006c] transition-all duration-700"
                  style={{ width: `${percentualVendido}%` }}
                />
              </div>

              <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3">

                <div className="rounded-2xl border border-[#d8eddf] bg-[#f5fbf6] p-5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#668a70]">
                    Livres
                  </span>

                  <p className="mt-2 font-serif text-3xl font-bold text-[#438456]">
                    {livres}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#f5e5bc] bg-[#fffbf1] p-5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#a68a50]">
                    Reservadas
                  </span>

                  <p className="mt-2 font-serif text-3xl font-bold text-[#b58a30]">
                    {reservadas}
                  </p>
                </div>

                <div className="col-span-2 rounded-2xl border border-[#f1d2e0] bg-[#fff5fa] p-5 sm:col-span-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#b05a83]">
                    Pagas
                  </span>

                  <p className="mt-2 font-serif text-3xl font-bold text-[#d2006c]">
                    {pagas}
                  </p>
                </div>

              </div>

            </div>
          )}

        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section className="bg-white px-5 py-20 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-6xl">

          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#d2006c]">
              Entenda o projeto
            </span>

            <h2 className="mt-5 font-serif text-4xl font-normal text-[#29202a] sm:text-5xl">
              Como funciona?
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#927e89]">
              Participar é simples. São apenas quatro etapas para fazer
              parte dessa história.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

            {[
              {
                numero: "01",
                titulo: "Escolha seus números",
                descricao: "Selecione uma ou várias cotas entre 1 e 1000.",
              },
              {
                numero: "02",
                titulo: "Faça o pagamento",
                descricao: "Pix ou cartão de crédito.",
              },
              {
                numero: "03",
                titulo: "Aguarde o sorteio",
                descricao: "Resultado pela Loteria Federal, transmitido ao vivo.",
              },
              {
                numero: "04",
                titulo: "Receba o prêmio",
                descricao: "Combinamos diretamente com o ganhador a entrega.",
              },
            ].map((item) => (
              <div
                key={item.numero}
                className="group rounded-[1.75rem] border border-[#f1d5e2] bg-[#fff8fb] p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-[#e9a9c7] hover:shadow-xl hover:shadow-pink-100/60"
              >
                <span className="font-serif text-5xl font-normal text-[#e52b87] transition duration-300 group-hover:text-[#d2006c]">
                  {item.numero}
                </span>

                <h3 className="mt-6 text-lg font-bold text-[#29202a]">
                  {item.titulo}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#806f79]">
                  {item.descricao}
                </p>
              </div>
            ))}

          </div>
        </div>
      </section>

      {/* ACESSO AOS NÚMEROS */}
      <section className="relative overflow-hidden bg-[linear-gradient(120deg,#fce4ef_0%,#fff5fa_55%,#fce4ef_100%)] px-5 py-20 text-center sm:px-8 lg:py-24">
        <div className="mx-auto max-w-3xl">

          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#d2006c]">
            Faça parte dessa história
          </span>

          <h2 className="mt-5 font-serif text-4xl font-normal leading-tight text-[#29202a] sm:text-5xl">
            Todo grande sonho começa com um primeiro passo.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-[#806f79]">
            Escolha suas cotas e venha fazer parte dessa jornada com a gente.
          </p>

          <div className="mt-9">
            <Link
              href="/numeros"
              className="inline-flex items-center justify-center gap-3 rounded-full bg-[#e52b87] px-10 py-4 text-base font-bold text-white shadow-xl shadow-pink-300/40 transition duration-300 hover:-translate-y-1 hover:bg-[#d2006c] hover:shadow-2xl"
            >
              Consultar números
              <span className="text-xl">→</span>
            </Link>
          </div>

        </div>
      </section>

      {/* RODAPÉ */}
      <footer className="border-t border-[#f1dce6] bg-[#fdf9fb] px-5 py-10 sm:px-8">

        <div className="mx-auto max-w-6xl text-center">

          <p className="font-serif text-2xl font-bold text-[#d2006c]">
            Um Sonho por um Sonho
          </p>

          <p className="mt-3 text-sm text-[#927e89]">
            Uma campanha, um grande propósito.
          </p>

          <div className="mx-auto mt-7 h-px max-w-xs bg-[#f0d8e4]" />

          <p className="mt-6 text-xs text-[#a18e98]">
            Felipe & Daniele
          </p>

        </div>

      </footer>

    </main>
  );
}
