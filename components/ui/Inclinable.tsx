"use client";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import type { PointerEvent, ReactNode } from "react";

/** Tarjeta que se inclina hacia el cursor, con un reflejo que lo sigue. En táctil no hace nada */
export function Inclinable({ children, className = "" }: { children: ReactNode; className?: string }) {
  const rx = useSpring(useMotionValue(0), { stiffness: 180, damping: 18 });
  const ry = useSpring(useMotionValue(0), { stiffness: 180, damping: 18 });
  const px = useMotionValue(50);
  const py = useMotionValue(50);
  const brillo = useMotionValue(0);
  const fondo = useMotionTemplate`radial-gradient(circle at ${px}% ${py}%, rgb(236 217 168 / 0.28), transparent 55%)`;
  const mover = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    rx.set((0.5 - y) * 11);
    ry.set((x - 0.5) * 13);
    px.set(x * 100);
    py.set(y * 100);
    brillo.set(1);
  };
  const soltar = () => {
    rx.set(0);
    ry.set(0);
    brillo.set(0);
  };
  return (
    <motion.div onPointerMove={mover} onPointerLeave={soltar} style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }} className={`relative ${className}`}>
      {children}
      <motion.span aria-hidden className="pointer-events-none absolute inset-0 transition-opacity duration-500" style={{ background: fondo, opacity: brillo }} />
    </motion.div>
  );
}
