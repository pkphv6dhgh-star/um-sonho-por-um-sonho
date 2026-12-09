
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
  const percentualVendido =
    total > 0 ? (pagas / total) * 100 : 0;

  return (
    <main className="min-h-screen bg-[#fff8fb] text-[#171318]">

      {/* DESTAQUE PRINCIPAL */}
      <section className="bg-[linear-gradient(110deg,#fce4ef_0%,#fff5fa_52%,#fff_100%)]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:min-h-[650px] lg:grid-cols-2 lg:gap-14 lg:py-20">

          <div className="order-2 lg:order-1">

            <span className="inline-flex items-center rounded-full border border-pink-200 bg-white/70 px-4 py-2 text-sm font-[12px] text-[#f51b91]">
              Um Sonho por um Sonho
            </span>

            <h1 className="mt-7 font-serif text-5xl font-normal leading-[1.08] tracking-tight text-[#171318] sm:text-6xl lg:text-7xl">
              Uma <span className="text-[#f51b91]">clássica</span>, um{" "}
              <span className="text-[#f51b91]">sonho</span> por um sonho.
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-8 text-[#51434d]">
              Uma clássica, um sonho por um sonho.
              Concorra a uma Yamaha DT 200 1991 reformada — e ajude
              a transformar um intercâmbio em realidade.
              Apenas R$ 45,00 por cota.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/regulamento"
                className="botao-principal"
              >
                Conhecer a campanha
              </Link>

              <Link
                href="/transparencia"
                className="botao-secundario"
              >
                Ver transparência
              </Link>
            </div>

          </div>

          {/* FOTO PRINCIPAL DA MOTO */}
          <div className="order-1 overflow-hidden rounded-[2rem] shadow-2xl shadow-pink-300/30 lg:order-2">
            <Image
              src="/moto-real.jpg"
              alt="Motocicleta Yamaha DT 200 ao pôr do sol"
              width={1200}
              height={1600}
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="h-[420px] w-full object-cover object-center sm:h-[550px]"
            />
          </div>

        </div>
      </section>

      {/* APRESENTAÇÃO DA PROPOSTA */}
      <section className="bg-white px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-6xl">

          {/* TEXTO DE APRESENTAÇÃO */}
          <div className="mx-auto max-w-2xl text-center">

            <span className="text-sm font-bold uppercase tracking-[0.18em] text-[#f51b91]">
              Por trás da campanha
            </span>

            <h2 className="titulo-secao mt-4 font-serif font-normal">
              Sua <span className="text-[#f51b91]">cota</span> ajuda a colocar um{" "}
              <span className="text-[#f51b91]">sonho</span> no mapa.
            </h2>



            <p className="texto-padrao mt-6">
              Esta ação nasceu de um propósito: viabilizar um intercâmbio
              — uma jornada de estudo, cultura e crescimento fora do país.
              Cada número vendido é um passo a mais nessa viagem,
              e a moto é o presente para quem caminhar junto!
              Você concorre a uma clássica reformada e, ao mesmo tempo,
              faz parte de uma história de superação.
              Duas histórias rodando juntas: a da moto que volta às ruas
              e a do projeto que decola.
            </p>

          </div>

          {/* FOTO E INFORMAÇÕES LADO A LADO */}
          <div className="mt-14 grid items-stretch gap-8 md:grid-cols-2">

            {/* FOTO DA MOTOCICLETA */}
            <div className="relative min-h-[420px] overflow-hidden rounded-[2rem] shadow-xl shadow-pink-200/40">

              <Image
                src="/moto-real.jpg"
                alt="Motocicleta Yamaha DT 200 1991"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover object-center"
              />

            </div>

            {/* INFORMAÇÕES DA MOTOCICLETA */}
            <div className="cartao-padrao flex flex-col justify-center bg-[#fff8fb] sm:p-8">

              <span className="text-sm font-bold uppercase tracking-[0.18em] text-[#f51b91]">
                Conheça o prêmio
              </span>



              <h3 className="mt-4 font-serif text-3xl font-normal text-[#171318]">
                Yamaha DT 200 ou{" "}
                <span className="font-semibold text-[#A94F7E] text-[33px]" >
                  R$ 10.000,00
                </span>
              </h3>



              <p className="mt-4 leading-7 text-[#756570]">
                Uma clássica de 1991, reformada do zero,
                com documentação em dia e transferência sem pendências.
                Uma máquina que volta às ruas em estado de exposição.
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
                    className="flex flex-col justify-between gap-1 border-b border-pink-100 pb-3 sm:flex-row sm:gap-4"
                  >
                    <span className="font-semibold text-[#756570]">
                      {titulo}
                    </span>

                    <span className="font-bold text-[#352832] sm:text-right">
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
      <section className="bg-[#fff8fb] px-5 py-12 sm:px-8">
        <div className="mx-auto max-w-6xl">

          {erroConsulta ? (
            <div className="rounded-2xl border border-pink-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-gray-600">
                Não foi possível consultar o progresso das cotas no momento.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-pink-200 bg-white p-6 shadow-sm">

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
          )}

        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section className="bg-[#fff8fb] px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-6xl">

          <div className="text-center">

            <span className="text-sm font-bold uppercase tracking-[0.18em] text-[#f51b91]">
              Entenda o projeto
            </span>

            <h2 className="titulo-secao mt-4 font-serif font-normal">
              Como funciona?
            </h2>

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
                className="cartao-padrao transition duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="font-serif text-4xl text-[#f51b91]">
                  {item.numero}
                </span>

                <h3 className="mt-5 text-xl font-bold text-[#171318]">
                  {item.titulo}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#756570]">
                  {item.descricao}
                </p>
              </div>
            ))}

          </div>
        </div>
      </section>

      {/* ACESSO AOS NÚMEROS */}
      <section className="bg-[linear-gradient(110deg,#fce4ef,#fff5fa)] px-5 py-20 text-center sm:px-8">
        <div className="mx-auto max-w-3xl">

          <Link
            href="/numeros"
            className="botao-principal"
          >
            Consultar números
          </Link>

        </div>
      </section>

      {/* RODAPÉ */}
      <footer className="bg-[#fdf9f7] px-5 py-8 text-center text-sm">
        <p className="font-serif text-xl font-bold text-[#f51b91]">
          Um Sonho por um Sonho
        </p>
      </footer>

    </main>
  );
}
