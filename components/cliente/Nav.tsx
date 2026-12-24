"use client";
import { motion } from "framer-motion";
import { LOCAL } from "@/lib/local";
import { useCliente } from "@/context/ClienteProvider";

const ENLACES = [
  ["Ruleta", "#ruleta"],
  ["Carta", "#carta"],
  ["Reservados", "#reservados"],
  ["El local", "#local"],
];

export function Nav() {
  const { mesa, pedirMesa } = useCliente();
  return (
    <motion.header
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-3 top-3 z-40 sm:inset-x-6 sm:top-5"
    >
      <nav aria-label="Principal" className="cristal mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full pl-5 pr-2">
        <a href="#inicio" className="titular text-xl tracking-[0.02em]" aria-label={`${LOCAL.nombre}, inicio`}>
          Oblivion
        </a>
        <ul className="hidden items-center gap-1 md:flex">
          {ENLACES.map(([t, h]) => (
            <li key={h}>
              <a href={h} className="rounded-full px-4 py-2 text-sm text-niebla transition-colors hover:text-hueso">{t}</a>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => pedirMesa()}
          className="min-h-10 rounded-full border border-oro/40 px-4 text-sm font-semibold text-oro-claro transition-colors hover:border-oro hover:bg-oro/10"
        >
          {mesa ? `Mesa ${mesa}` : "Elegir mesa"}
        </button>
      </nav>
    </motion.header>
  );
}
