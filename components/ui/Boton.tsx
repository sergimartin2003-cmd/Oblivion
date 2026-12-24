"use client";
import { motion, useMotionValue, useSpring, type HTMLMotionProps } from "framer-motion";
import type { PointerEvent } from "react";

type Props = HTMLMotionProps<"button"> & { variante?: "oro" | "linea"; iman?: boolean };

const ESTILO = {
  oro: "destello bg-oro text-obsidiana hover:bg-oro-claro disabled:bg-ceniza disabled:text-niebla",
  linea: "border border-hueso/25 text-hueso hover:border-oro hover:text-oro-claro disabled:opacity-40",
};

/** Botón principal. En ratón se deja atraer por el cursor; en táctil solo se hunde al pulsar */
export function Boton({ variante = "oro", iman = true, className = "", children, ...resto }: Props) {
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 });
  const mover = (e: PointerEvent<HTMLButtonElement>) => {
    if (!iman || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.22);
    y.set((e.clientY - r.top - r.height / 2) * 0.3);
  };
  const soltar = () => {
    x.set(0);
    y.set(0);
  };
  return (
    <motion.button
      type="button"
      style={{ x, y }}
      onPointerMove={mover}
      onPointerLeave={soltar}
      whileTap={{ scale: 0.97 }}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 text-[15px] font-bold transition-colors duration-300 disabled:cursor-not-allowed ${ESTILO[variante]} ${className}`}
      {...resto}
    >
      {children}
    </motion.button>
  );
}
