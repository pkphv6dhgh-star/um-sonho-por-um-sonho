
import Link from "next/link";

import { Cormorant_Garamond } from "next/font/google";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400"],
});

export default function Cabecalho() {
  return (
    <header className="cabecalho">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 md:flex-row md:items-center md:justify-between">

        {/* Identidade do projeto */}
        <Link href="/" className="cabecalho-logo">
          <span className="cabecalho-logo-bolinha" />
          <h1 className={`cabecalho-titulo ${cormorant.className}`}>
            Uma Clássica
          </h1>
        </Link>

        {/* Menu de navegação */}
        <nav
          aria-label="Navegação principal"
          className="menu-navegacao flex flex-wrap items-center gap-x-6 gap-y-3"
        >
          <Link href="/" className="menu-link">
            Início
          </Link>

          <Link href="/numeros" className="menu-link">
            Números
          </Link>

          <Link href="/regulamento" className="menu-link">
            Regulamento
          </Link>

          <Link
            href="/admin/login" className="menu-link">
           Admin
          </Link>
        </nav>

      </div>
    </header>
  );
}
