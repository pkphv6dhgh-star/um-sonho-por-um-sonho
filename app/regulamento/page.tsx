
import Link from "next/link";

const secoes = [
  { id: "sobre", numero: "01", titulo: "Sobre a campanha" },
  { id: "premio", numero: "02", titulo: "Prêmio" },
  { id: "pagamento", numero: "03", titulo: "Pagamento" },
  { id: "sorteio", numero: "04", titulo: "Sorteio pela Loteria Federal" },
  { id: "acompanhamento", numero: "05", titulo: "Acompanhamento e lembretes" },
  { id: "resultado", numero: "06", titulo: "Resultado e entrega" },
  { id: "independencia", numero: "07", titulo: "Independência e ausência de vínculos" },
  { id: "disposicoes", numero: "08", titulo: "Disposições gerais" },
];

const cardClass =
  "group mb-6 scroll-mt-24 rounded-2xl border border-pink-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-pink-300 hover:shadow-lg md:p-8";

function TituloSecao({
  numero,
  children,
}: {
  numero: string;
  children: React.ReactNode;
}) {
  return (
    <h2 className="mb-5 flex items-center gap-3 text-xl font-bold text-gray-900">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pink-100 text-sm font-bold text-[#D2006C] transition-colors duration-300 group-hover:bg-[#FF3F9A] group-hover:text-white">
        {numero}
      </span>
      {children}
    </h2>
  );
}

export default function Regulamento() {
  return (
    <main
      id="top"
      className="min-h-screen scroll-smooth px-4 py-10 pb-28 md:px-6 md:py-14"
      style={{ backgroundColor: "#fdf9f7", color: "#111116" }}
    >
      <div className="mx-auto max-w-4xl">

        {/* CABEÇALHO */}
        <header className="mb-12 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-pink-50 px-5 py-2 text-sm font-bold uppercase tracking-widest text-[#D2006C]">
            <span className="h-2 w-2 rounded-full bg-[#FF3F9A]" />
            Documento oficial
          </span>

          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-gray-900 md:text-5xl">
            Regulamento
          </h1>

          <div className="mx-auto mt-4 h-1 w-20 rounded-full bg-[#FF3F9A]" />

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-gray-600 md:text-lg">
            Tudo o que você precisa saber antes de participar.
            Iniciativa independente, sorteio pela Loteria Federal.
          </p>
        </header>

        {/* NAVEGAÇÃO RÁPIDA */}
        <nav className="mb-8 rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#D2006C]">
            Navegação rápida
          </h2>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {secoes.map((secao) => (
              <a
                key={secao.id}
                href={`#${secao.id}`}
                className="rounded-lg border border-pink-100 bg-[#fdf9f7] px-3 py-3 text-sm font-medium text-gray-700 transition-all duration-200 hover:border-[#FF3F9A] hover:bg-pink-50 hover:text-[#D2006C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3F9A]"
              >
                <span className="mr-1 font-bold text-[#FF3F9A]">
                  {secao.numero}.
                </span>
                {secao.titulo}
              </a>
            ))}
          </div>
        </nav>

        {/* 01 - SOBRE */}
        <section id="sobre" className={cardClass}>
          <TituloSecao numero="01">Sobre a campanha</TituloSecao>

          <p className="leading-8 text-gray-700">
            São ofertadas 1000 cotas numeradas de 0001 a 1000,
            ao valor unitário de R$ 45,00. O participante pode
            adquirir quantas cotas desejar, sujeito à disponibilidade.
            A arrecadação destina-se a apoiar um projeto pessoal
            de intercâmbio internacional.
          </p>
        </section>

        {/* 02 - PRÊMIO */}
        <section id="premio" className={cardClass}>
          <TituloSecao numero="02">Prêmio</TituloSecao>

          <div className="space-y-5 leading-relaxed text-gray-700">

            <div className="rounded-xl border border-pink-200 bg-pink-50 p-5">
              <span className="text-xs font-bold uppercase tracking-widest text-[#D2006C]">
                Prêmio especial
              </span>

              <p className="mt-2 text-xl font-extrabold text-gray-900 md:text-2xl">
                R$ 10.000,00 em dinheiro ou uma Yamaha DT 200, ano 1991.
              </p>

              <p className="mt-3 text-sm text-gray-600">
                O ganhador poderá escolher exclusivamente uma das
                duas opções de premiação.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">

              {/* DINHEIRO */}
              <div className="rounded-xl border border-pink-100 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-pink-100 text-2xl">
                  💰
                </div>

                <h3 className="font-bold text-[#D2006C]">
                  OPÇÃO 1 – DINHEIRO
                </h3>

                <p className="mt-3 text-3xl font-extrabold text-gray-900">
                  R$ 10.000
                </p>

                <p className="mt-2 text-sm text-gray-600">
                  Dez mil reais, pagos ao ganhador por meio de
                  transferência via PIX.
                </p>
              </div>

              {/* MOTOCICLETA */}
              <div className="rounded-xl border border-pink-100 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-pink-100 text-2xl">
                  🏍️
                </div>

                <h3 className="font-bold text-[#D2006C]">
                  OPÇÃO 2 – MOTOCICLETA
                </h3>

                <p className="mt-2 text-xl font-extrabold text-gray-900">
                  Yamaha DT 200
                </p>

                <span className="text-sm font-semibold text-[#FF3F9A]">
                  Ano 1991
                </span>

                <ul className="mt-4 space-y-3 text-sm text-gray-600">
                  <li>✓ Mais de R$ 25.000,00 investidos em peças e mão de obra.</li>
                  <li>✓ Restaurada conforme o padrão original.</li>
                  <li>✓ Documentação em dia, sem pendências.</li>
                  <li>✓ Apta à transferência de propriedade.</li>
                </ul>
              </div>
            </div>

            {/* AVISO */}
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
              <p className="font-bold text-amber-800">
                ⚠ IMPORTANTE!
              </p>

              <p className="mt-2 text-sm leading-relaxed text-gray-700">
                As opções são alternativas entre si. O ganhador
                receberá somente o prêmio escolhido, não sendo
                cumulativos o valor em dinheiro e a motocicleta.
              </p>
            </div>
          </div>
        </section>

        {/* 03 - PAGAMENTO */}
        <section id="pagamento" className={cardClass}>
          <TituloSecao numero="03">Pagamento</TituloSecao>

          <p className="leading-8 text-gray-700">
            O pagamento é realizado via Pix ou cartão de crédito.
            Após a escolha dos números, o link de pagamento é
            gerado e enviado individualmente via WhatsApp.
            As cotas só são consideradas válidas e reservadas
            após a confirmação do pagamento.
          </p>
        </section>

        {/* 04 - SORTEIO */}
        <section id="sorteio" className={cardClass}>
          <TituloSecao numero="04">
            Sorteio pela Loteria Federal
          </TituloSecao>

          <p className="leading-8 text-gray-700">
            O número contemplado será definido com base no resultado
            oficial da Loteria Federal do Brasil da data anunciada
            nesta página e nas redes sociais. Por se tratar de um
            sorteio público, oficial e auditável, garante-se total
            transparência e independência do processo. Em caso de
            não realização da extração no dia previsto, será
            considerada a extração imediatamente seguinte.
          </p>
        </section>

        {/* 05 - ACOMPANHAMENTO */}
        <section id="acompanhamento" className={cardClass}>
          <TituloSecao numero="05">
            Acompanhamento e lembretes
          </TituloSecao>

          <p className="leading-8 text-gray-700">
            A porcentagem de cotas vendidas é atualizada nesta
            página, assim como a previsão da data do sorteio.
          </p>
        </section>

        {/* 06 - RESULTADO */}
        <section id="resultado" className={cardClass}>
          <TituloSecao numero="06">
            Resultado e entrega
          </TituloSecao>

          <p className="leading-8 text-gray-700">
            O ganhador será contatado diretamente pelo telefone
            informado no momento da compra. A retirada/entrega
            da motocicleta e os trâmites de transferência serão
            combinados entre as partes.
          </p>
        </section>

        {/* 07 - INDEPENDÊNCIA */}
        <section id="independencia" className={cardClass}>
          <TituloSecao numero="07">
            Independência e ausência de vínculos
          </TituloSecao>

          <p className="leading-8 text-gray-700">
            Esta campanha é uma iniciativa 100% independente,
            organizada por pessoa física com finalidade exclusiva
            de apoiar um projeto pessoal de intercâmbio.
            NÃO possui qualquer vínculo, patrocínio, parceria
            ou relação comercial com a Yamaha Motor, suas
            concessionárias, lojas, oficinas, marcas, distribuidoras
            ou qualquer outra empresa. Marcas e nomes citados
            são apenas referência ao modelo do veículo.
          </p>
        </section>

        {/* 08 - DISPOSIÇÕES */}
        <section id="disposicoes" className={cardClass}>
          <TituloSecao numero="08">Disposições gerais</TituloSecao>

          <p className="leading-8 text-gray-700">
            Ao adquirir uma cota, o participante declara estar
            ciente e de acordo com todos os itens deste regulamento.
            Casos omissos serão resolvidos diretamente pela
            organização, sempre com base nos princípios da boa-fé,
            transparência e respeito ao participante.
          </p>
        </section>

        {/* CONTATO */}
        <section className="mb-8 rounded-2xl border border-pink-200 bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-md md:p-8">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FF3F9A]">
            Estamos à disposição
          </span>

          <h2 className="mb-3 mt-2 text-2xl font-bold text-[#D2006C]">
            Ficou com dúvidas?
          </h2>

          <p className="mb-6 text-gray-600">
            Entre em contato conosco pelo WhatsApp.
            Teremos prazer em ajudar!
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href="https://wa.me/5519989901417"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 py-4 font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:bg-[#1DA851] hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
            >
              <span>WhatsApp</span>
              <span>↗</span>
            </a>

            <Link
              href="/numeros"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF3F9A] px-6 py-4 font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:bg-[#D2006C] hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500"
            >
              Escolher Números
              <span>→</span>
            </Link>
          </div>
        </section>

      </div>

      {/* RODAPÉ */}
      <footer className="mt-12 border-t border-pink-100 px-5 py-10 text-center">
        <p className="text-xl font-bold text-[#f51b91]">
          Um Sonho por um Sonho
        </p>

        <p className="mt-2 text-xs text-gray-500">
          Obrigado por fazer parte desta iniciativa.
        </p>
      </footer>

      {/* BOTÕES FLUTUANTES */}
      <div className="fixed bottom-5 right-4 z-50 flex flex-col items-end gap-3 md:bottom-8 md:right-8">

        {/* VOLTAR AO TOPO */}
        <a
          href="#top"
          aria-label="Voltar ao topo"
          title="Voltar ao topo"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-pink-200 bg-white text-xl font-bold text-[#D2006C] shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-pink-50 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3F9A]"
        >
          ↑
        </a>

        {/* ESCOLHER NÚMEROS */}
        <Link
          href="/numeros"
          className="flex items-center justify-center gap-2 rounded-full bg-[#FF3F9A] px-5 py-4 font-bold text-white shadow-xl transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:bg-[#D2006C] hover:shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500"
        >
          <span>Escolher números</span>
          <span>→</span>
        </Link>
      </div>
    </main>
  );
}
