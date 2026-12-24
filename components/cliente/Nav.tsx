"use client";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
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
  const { scrollYProgress } = useScroll();
  const avance = useSpring(scrollYProgress, { stiffness: 140, damping: 28 });
  const mecha = useTransform(avance, (v) => `${Math.min(1, Math.max(0, v)) * 100}%`);
  return (
    <motion.header
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-3 top-3 z-40 sm:inset-x-6 sm:top-5"
    >
      <nav aria-label="Principal" className="cristal relative mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full pl-5 pr-2">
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
        {/* La mecha se va consumiendo según bajas */}
        <span aria-hidden className="pointer-events-none absolute inset-x-6 -bottom-px h-px">
          <motion.span className="absolute inset-y-0 left-0 bg-linear-to-r from-transparent to-brasa" style={{ width: mecha }} />
          <motion.span className="latido absolute -top-[2px] size-[5px] rounded-full bg-brasa shadow-[0_0_12px_3px_var(--color-brasa)]" style={{ left: mecha }} />
        </span>
      </nav>
    </motion.header>
  );
}
