
import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#FADADD] text-[#352832]">

      {/* DESTAQUE PRINCIPAL */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-2 lg:py-20">

        <div className="order-2 lg:order-1">
          <span className="inline-block rounded-full border border-pink-200 bg-pink-50 px-4 py-2 text-[26px] font-bold uppercase tracking-widest text-[#a34c79]">
            Um Sonho por um Sonho
          </span>

          <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Um sonho pode mudar uma{" "}
            <span className="text-[#bd6392]">história.</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-[#756570]">
            Uma clássica, um sonho por um sonho.
            Concorra a uma Yamaha DT 200 1991 reformada — e ajude
            a transformar um intercâmbio em realidade.
            Apenas R$ 45,00 por cota.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/regulamento"
              className="rounded-full bg-[#a94f7e] px-7 py-3.5 font-semibold text-white shadow-lg shadow-pink-200 transition hover:bg-[#d2006c]"
            >
              Conhecer a campanha
            </Link>

            <Link
              href="/transparencia"
              className="rounded-full border border-[#d9b5c9] bg-white px-7 py-3.5 font-semibold text-[#93466f] transition hover:bg-pink-50"
            >
              Ver transparência
            </Link>
          </div>
        </div>

        {/* FOTO PRINCIPAL DA MOTO */}
        <div className="order-1 overflow-hidden rounded-3xl border-4 border-white shadow-xl shadow-pink-200/60 lg:order-2">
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

      </section>

      {/* APRESENTAÇÃO DA PROPOSTA */}
      <section className="bg-white px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-6xl">

          {/* TEXTO DE APRESENTAÇÃO */}
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-widest text-[#b45b88]">
              Por trás da rifa
            </span>

            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
              Sua cota ajuda a colocar um sonho no mapa.
            </h2>

            <p className="mt-5 leading-8 text-[#756570]">
              Esta rifa nasceu de um propósito: viabilizar um intercâmbio
              — uma jornada de estudo, cultura e crescimento fora do país.
              Cada número vendido é um passo a mais nessa viagem,
              e a moto é o presente para quem caminhar junto.
              Você concorre a uma clássica reformada e, ao mesmo tempo,
              faz parte de uma história de superação.
              Duas histórias rodando juntas: a da moto que volta às ruas
              e a do projeto que decola.
            </p>
          </div>

          {/* FOTO E INFORMAÇÕES LADO A LADO */}
          <div className="mt-12 grid items-stretch gap-6 md:grid-cols-2">

            {/* FOTO DA MOTOCICLETA */}
            <div className="relative min-h-[420px] overflow-hidden rounded-3xl border-4 border-white shadow-xl shadow-pink-200/60">

              <Image
                src="/moto-real.jpg"
                alt="Motocicleta Yamaha DT 200 1991"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover object-center"
              />

            </div>

            {/* INFORMAÇÕES DA MOTOCICLETA */}
            <div className="flex flex-col justify-center rounded-3xl border border-pink-100 bg-[#fff8fb] p-6 shadow-sm sm:p-8">

              <span className="text-sm font-bold uppercase tracking-widest text-[#ff3f9a]">
                Conheça o prêmio
              </span>

              <h3 className="mt-3 text-3xl font-extrabold text-[#352832]">
                Yamaha DT 200
              </h3>

              <p className="mt-3 leading-7 text-[#756570]">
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

      {/* COMO FUNCIONA */}
      <section className="px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-6xl">

          <div className="text-center">
            <span className="text-sm font-bold uppercase tracking-widest text-[#b45b88]">
              Entenda o projeto
            </span>

            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
              Como funciona?
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

            {[
              {
                numero: "01",
                titulo: "Escolha seus números",
                descricao: "Selecione uma ou várias cotas entre 1 e 1000.",
              },
              {
                numero: "02",
                titulo: "Faça o pagamento",
                descricao: "Pix ou cartão de crédito. Enviamos o link no WhatsApp.",
              },
              {
                numero: "03",
                titulo: "Aguarde o sorteio",
                descricao: "Resultado pela Loteria Federal, transmitido ao vivo.",
              },
              {
                numero: "04",
                titulo: "Receba a moto",
                descricao: "Combinamos diretamente com o ganhador a entrega.",
              },
            ].map((item) => (
              <div
                key={item.numero}
                className="rounded-3xl bg-white p-7 shadow-sm ring-1 ring-pink-100"
              >
                <span className="text-3xl font-extrabold text-[#d18aad]">
                  {item.numero}
                </span>

                <h3 className="mt-5 text-xl font-bold">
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
      <section className="px-5 py-16 text-center sm:px-8">
        <div className="mx-auto max-w-3xl">

          <Link
            href="/numeros"
            className="mt-7 inline-flex rounded-full bg-[#a94f7e] px-8 py-3.5 font-semibold text-white shadow-lg shadow-pink-200 transition hover:bg-[#d2006c]"
          >
            Consultar números
          </Link>

        </div>
      </section>

      {/* RODAPÉ */}
      <footer className="bg-[#352832] px-5 py-8 text-center text-sm text-pink-100">
        <p className="text-lg font-bold text-white">
          Um Sonho por um Sonho
        </p>
      </footer>

    </main>
  );
}
