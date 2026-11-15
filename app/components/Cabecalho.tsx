
import Link from "next/link";

export default function Cabecalho() {
  return (
    <header
      className="sticky top-0 z-50 px-6 py-5 shadow-md"
      style={{ backgroundColor: "#fdf9f7" }}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-5 md:flex-row md:items-center md:justify-between">

        {/* Identidade do projeto */}
        <Link href="/" className="group">
          <h1
            className="text-[32px] font-[arial] tracking-tight"
            style={{ color: "#d30867" }}
          >
            Um Sonho por um Sonho
          </h1>

          <p
            className="mt-1 text-sm font-medium"

          >
            Uma campanha para realizar um sonho
          </p>
        </Link>

        {/* Menu de navegação */}
        <nav
          aria-label="Navegação principal"
          className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[16px] font-[arial]"
        >
          <Link
            href="/"
            className="transition-colors duration-200 hover:text-[#d2006c]"

          >
            Início
          </Link>

          <Link
            href="/numeros"
            className="transition-colors duration-200 hover:text-[#d2006c]"

          >
            Números
          </Link>

          <Link
            href="/regulamento"
            className="transition-colors duration-200 hover:text-[#d2006c]"

          >
            Regulamento
          </Link>

          <Link
            href="/transparencia"
            className="transition-colors duration-200 hover:text-[#d2006c]"

          >
            Transparencia
          </Link>
        </nav>

      </div>
    </header>
  );
}
