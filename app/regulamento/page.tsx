
import Link from "next/link";

export default function Regulamento() {
  return (
    <main
      className="min-h-screen px-6 py-12"
      style={{ backgroundColor: "#fdf9f7", color: "#111116" }}
    >
      <div className="mx-auto max-w-4xl">

        {/* Cabeçalho da página */}
        <div className="mb-10 text-center">
          <span
            className="inline-block rounded-full px-5 py-2 text-[#FF3F9A] font-[arial] text-[22px]  uppercase "

          >
            Documento oficial
          </span>

          <h1
            className="mt-5 text-[35px] font-[arial] md:text-4xl "

          >
            Regulamento
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-gray-700">
            Tudo o que você precisa saber antes de participar.
            Iniciativa independente, sorteio pela Loteria Federal.
          </p>
        </div>

        {/* Apresentação */}
        <section className="mb-6 rounded-2xl border border-pink-100 bg-white p-6 shadow-sm md:p-8">
          <h2
            className="mb-4 text-xl font-[arial]"

          >
            1. Sobre a campanha
          </h2>

          <p className="leading-relaxed text-gray-700">
            São ofertadas 1000 cotas numeradas de 0001 a 1000, ao valor unitário de R$ 45,00.
            O participante pode adquirir quantas cotas desejar, sujeito à disponibilidade.
            A arrecadação destina-se a apoiar um projeto pessoal de intercâmbio internacional.
          </p>
        </section>

        <section className="mb-6 rounded-2xl border border-pink-100 bg-white p-6 shadow-sm md:p-8">
          <h2
            className="mb-4 text-xl font-[arial]"

          >
            2. Prêmio
          </h2>

          <p className="leading-relaxed text-gray-700">
            **PRÊMIO: R$ 10.000,00 EM DINHEIRO OU 1 (UMA) MOTOCICLETA YAMAHA DT 200, ANO 1991.**

            O ganhador poderá escolher exclusivamente uma das seguintes opções:

            **OPÇÃO 1 – DINHEIRO:** R$ 10.000,00 (dez mil reais), pagos via PIX.

            **OPÇÃO 2 – MOTOCICLETA:** 1 (uma) motocicleta Yamaha DT 200, ano 1991, modelo clássico de rua, reformada conforme o padrão original, com mais de R$ 25.000,00 investidos em peças e mão de obra.

            A motocicleta encontra-se com a documentação em dia, sem pendências e apta à transferência de propriedade para o ganhador.

            **IMPORTANTE:** As opções são alternativas entre si. O ganhador receberá somente o prêmio escolhido, não sendo cumulativos o valor em dinheiro e a motocicleta.
          </p>
        </section>

        <section className="mb-6 rounded-2xl border border-pink-100 bg-white p-6 shadow-sm md:p-8">
          <h2
            className="mb-4 text-xl font-[arial]"

          >
            3. Pagamento
          </h2>

          <p className="leading-relaxed text-gray-700">
            O pagamento é realizado via Pix ou cartão de crédito. Após a escolha dos números,
            o link de pagamento é gerado e enviado individualmente via WhatsApp.
            As cotas só são consideradas válidas e reservadas após a confirmação do pagamento.

          </p>
        </section>

        <section className="mb-6 rounded-2xl border border-pink-100 bg-white p-6 shadow-sm md:p-8">
          <h2
            className="mb-4 text-xl font-[arial]"

          >
            4. Sorteio pela Loteria Federal
          </h2>

          <p className="leading-relaxed text-gray-700">
            O número contemplado será definido com base no resultado oficial da Loteria Federal do Brasil da data anunciada nesta página e nas redes sociais. Por se tratar de um sorteio público, oficial e auditável, garante-se total transparência e independência do processo. Em caso
            de não realização da extração no dia previsto, será considerada a extração imediatamente seguinte.
          </p>
        </section>

        <section className="mb-6 rounded-2xl border border-pink-100 bg-white p-6 shadow-sm md:p-8">
          <h2
            className="mb-4 text-xl font-[arial]"

          >
            5. Acompanhamento e lembretes
          </h2>

          <p className="leading-relaxed text-gray-700">
            A porcentagem de cotas vendidas é atualizada nesta página e a previsão da data do sorteio.
          </p>
        </section>

        <section className="mb-6 rounded-2xl border border-pink-100 bg-white p-6 shadow-sm md:p-8">
          <h2
            className="mb-4 text-xl font-[arial]"

          >
            6. Resultado e entrega
          </h2>

          <p className="leading-relaxed text-gray-700">
            O ganhador será contatado diretamente pelo telefone informado no momento da compra.
            A retirada/entrega da motocicleta e os trâmites de transferência serão combinados entre as partes.
          </p>
        </section>

        <section className="mb-6 rounded-2xl border border-pink-100 bg-white p-6 shadow-sm md:p-8">
          <h2
            className="mb-4 text-xl font-[arial]"

          >
            7. Independência e ausência de vínculos
          </h2>

          <p className="leading-relaxed text-gray-700">
            Esta campanha é uma iniciativa 100% independente, organizada por pessoa
            física com finalidade exclusiva de apoiar um projeto pessoal de intercâmbio.
            NÃO possui qualquer vínculo, patrocínio,
            parceria ou relação comercial com a Yamaha Motor, suas concessionárias,
            lojas, oficinas, marcas,
            distribuidoras ou qualquer outra empresa. Marcas e nomes citados
            são apenas referência ao modelo do veículo.
          </p>
        </section>

        <section className="mb-6 rounded-2xl border border-pink-100 bg-white p-6 shadow-sm md:p-8">
          <h2
            className="mb-4 text-xl font-[arial]"

          >
            8. Disposições gerais
          </h2>

          <p className="leading-relaxed text-gray-700">
            Ao adquirir uma cota, o participante declara estar ciente e de acordo com todos os itens deste
            regulamento. Casos omissos serão resolvidos diretamente pela organização,
            sempre com base nos princípios da boa-fé, transparência e respeito ao participante.
          </p>
        </section>




        {/* Tirar Duvidas */}
        <section
          className="mb-8 rounded-2xl border p-6 md:p-8"
          style={{
            backgroundColor: "#fcfcfc",
            borderColor: "#fab9b9"
          }}
        >


          <h2 className="mb-3 text-[25px] font-[arial] text-[#D2006C]">
            Dúvidas
          </h2>

          <h2 className="mb-3 text-lg font-bold">
            Entre em contato pelo WhatsApp
          </h2>

          <a
            href="https://wa.me/5519999999999"
            target="_blank"
            rel="noopener noreferrer"
            className="mr-[40px] inline-block rounded-lg bg-[#25D366] px-5 py-3 font-semibold text-white transition-colors duration-200 hover:bg-[#1DA851]"
          >
            Falar pelo WhatsApp
          </a>
          <Link
            href="/numeros"
            className="inline-block rounded-xl px-8 py-3 font-bold text-white shadow-md transition-colors duration-200 hover:bg-[#d2006c]"
            style={{ backgroundColor: "#ff3f9a" }}
          >
            Escolher Números
          </Link>
        </section>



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
