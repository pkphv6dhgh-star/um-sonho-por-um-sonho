
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Cormorant_Garamond } from "next/font/google";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400"],
});

export default function Cabecalho() {
  const pathname = usePathname();
  const [menuAberto, setMenuAberto] = useState(false);

  const links = [
    { href: "/", label: "Início" },
    { href: "/numeros", label: "Números" },
    { href: "/regulamento", label: "Regulamento" },
    { href: "/admin/login", label: "Admin" },
  ];

  return (
    <header className="cabecalho sticky top-0 z-50 border-b border-pink-100 bg-[#fdf9f7]/95 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 md:px-8">

        {/* LOGO */}
        <Link
          href="/"
          onClick={() => setMenuAberto(false)}
          className="cabecalho-logo group flex items-center gap-3"
        >
          <span className="cabecalho-logo-bolinha h-3 w-3 rounded-full bg-[#FF3F9A] shadow-[0_0_12px_rgba(255,63,154,0.5)] transition-transform duration-300 group-hover:scale-125" />

          <h1 className={`cabecalho-titulo text-3xl text-[#D2006C] transition-colors duration-300 group-hover:text-[#FF3F9A] ${cormorant.className}`}>
            Uma Clássica
          </h1>
        </Link>

        {/* BOTÃO MOBILE */}
        <button
          type="button"
          aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuAberto}
          aria-controls="menu-principal"
          onClick={() => setMenuAberto(!menuAberto)}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-pink-200 bg-white text-2xl text-[#D2006C] shadow-sm transition-all duration-300 hover:bg-pink-50 md:hidden"
        >
          {menuAberto ? "×" : "☰"}
        </button>

        {/* MENU DESKTOP */}
        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-2 md:flex"
        >
          {links.map((link) => {
            const ativo =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);

            const compra = link.href === "/numeros";

            return (
              <Link
                key={link.href}
                href={link.href}
                className={
                  compra
                    ? `rounded-xl px-5 py-3 font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:bg-[#D2006C] hover:shadow-lg ${
                        ativo ? "bg-[#D2006C]" : "bg-[#FF3F9A]"
                      }`
                    : `rounded-xl px-4 py-3 font-semibold transition-all duration-300 hover:bg-pink-50 hover:text-[#D2006C] ${
                        ativo
                          ? "bg-pink-100 text-[#D2006C]"
                          : "text-gray-700"
                      }`
                }
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* MENU MOBILE */}
      <div
        id="menu-principal"
        className={`grid overflow-hidden transition-all duration-300 ease-in-out md:hidden ${
          menuAberto
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <nav
          aria-label="Menu mobile"
          className="min-h-0 overflow-hidden border-t border-pink-100 bg-[#fdf9f7] px-5"
        >
          <div className="flex flex-col gap-2 py-4">
            {links.map((link) => {
              const ativo =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuAberto(false)}
                  className={`rounded-xl px-5 py-4 font-semibold transition-all duration-200 ${
                    link.href === "/numeros"
                      ? "bg-[#FF3F9A] text-center text-white shadow-md hover:bg-[#D2006C]"
                      : ativo
                        ? "bg-pink-100 text-[#D2006C]"
                        : "text-gray-700 hover:bg-pink-50 hover:text-[#D2006C]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </header>
  );
}
