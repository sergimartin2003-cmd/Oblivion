"use client";
import { motion, useAnimationFrame, useInView, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { useCalma } from "@/lib/ganchos";

const envolver = (min: number, max: number, v: number) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

/** Cinta sin fin. Se mueve sola y acelera cuando haces scroll */
export function Cinta({ children, velocidad = 2, className = "" }: { children: ReactNode; velocidad?: number; className?: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const visible = useInView(caja, { margin: "20% 0px" });
  const calma = useCalma();
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const empuje = useTransform(useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 }), [-1800, 0, 1800], [-5, 0, 5]);
  const x = useTransform(base, (v) => `${envolver(-50, 0, v)}%`);

  useAnimationFrame((_, dt) => {
    if (!visible || calma) return;
    const paso = velocidad * (Math.min(dt, 60) / 1000);
    base.set(base.get() + paso * (1 + Math.abs(empuje.get())));
  });

  return (
    <div ref={caja} className={`overflow-hidden ${className}`}>
      <motion.div className="flex w-max will-change-transform" style={{ x }}>
        <div className="flex shrink-0">{children}</div>
        <div className="flex shrink-0" aria-hidden>{children}</div>
      </motion.div>
    </div>
  );
}
