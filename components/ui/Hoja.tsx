"use client";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

interface Props {
  abierta: boolean;
  cerrar: () => void;
  titulo: string;
  /** centro = diálogo; lado = cajón a la derecha. En móvil las dos suben desde abajo */
  forma?: "centro" | "lado";
  ancho?: string;
  pie?: ReactNode;
  children: ReactNode;
}

/** Hojas abiertas a la vez (la de la mesa puede salir encima del pedido) */
let abiertas = 0;
const ENFOCABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

export function Hoja({ abierta, cerrar, titulo, forma = "centro", ancho = "sm:max-w-lg", pie, children }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const cerrarRef = useRef(cerrar);
  cerrarRef.current = cerrar;
  const id = useId();

  useEffect(() => {
    if (!abierta) return;
    const antes = document.activeElement as HTMLElement | null;
    abiertas++;
    document.documentElement.style.overflow = "hidden";
    caja.current?.focus({ preventScroll: true });
    const tecla = (e: KeyboardEvent) => {
      // Solo responde la hoja que está encima
      if ([...document.querySelectorAll("[role=dialog]")].at(-1) !== caja.current) return;
      if (e.key === "Escape") cerrarRef.current();
      if (e.key !== "Tab" || !caja.current) return;
      const l = [...caja.current.querySelectorAll<HTMLElement>(ENFOCABLE)];
      if (!l.length) return;
      const [a, z] = [l[0], l[l.length - 1]];
      const activo = document.activeElement;
      if (e.shiftKey && (activo === a || activo === caja.current)) {
        e.preventDefault();
        z.focus();
      } else if (!e.shiftKey && activo === z) {
        e.preventDefault();
        a.focus();
      }
    };
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("keydown", tecla);
      if (--abiertas === 0) document.documentElement.style.overflow = "";
      antes?.focus?.({ preventScroll: true });
    };
  }, [abierta]);

  const lado = forma === "lado";
  return (
    <AnimatePresence>
      {abierta && (
        <motion.div
          className={`fixed inset-0 z-50 flex items-end ${lado ? "sm:items-stretch sm:justify-end" : "sm:items-center sm:justify-center sm:p-6"}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={cerrar} aria-hidden />
          <motion.div
            ref={caja}
            role="dialog"
            aria-modal="true"
            aria-labelledby={id}
            tabIndex={-1}
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className={`relative flex max-h-[92svh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-carbon outline-none ${
              lado ? "sm:max-h-none sm:max-w-md sm:rounded-none sm:border-y-0 sm:border-r-0" : `sm:rounded-3xl ${ancho}`
            }`}
          >
            <header className="flex items-center justify-between gap-4 px-5 pb-3 pt-5 sm:px-7 sm:pt-6">
              <h2 id={id} className="titular text-[1.75rem] leading-none">
                {titulo}
              </h2>
              <button
                type="button"
                onClick={cerrar}
                aria-label="Cerrar"
                className="-mr-2 grid size-11 shrink-0 place-items-center rounded-full text-niebla transition-colors hover:bg-white/5 hover:text-hueso"
              >
                <X size={20} />
              </button>
            </header>
            <div className="sin-barra flex-1 overflow-y-auto overscroll-contain px-5 pb-6 sm:px-7">{children}</div>
            {pie && (
              <footer className="border-t border-white/10 bg-carbon px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:px-7">{pie}</footer>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
