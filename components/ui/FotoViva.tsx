"use client";
import { AnimatePresence, motion, useInView, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useCalma } from "@/lib/ganchos";

interface Props {
  fotos: string[];
  alt: string;
  sizes: string;
  /** Milisegundos entre foto y foto */
  cada?: number;
  /** Retraso inicial, para que varias tarjetas no cambien a la vez */
  desfase?: number;
  className?: string;
  posicion?: string;
}

/** Foto que respira: se acerca despacio, se desplaza con el scroll y va alternando planos */
export function FotoViva({ fotos, alt, sizes, cada = 3800, desfase = 0, className = "", posicion = "50% 50%" }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const visible = useInView(caja, { margin: "0px 0px -10% 0px" });
  const calma = useCalma();
  const [i, setI] = useState(0);
  const { scrollYProgress } = useScroll({ target: caja, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-5%", "5%"]);

  useEffect(() => {
    if (!visible || calma || fotos.length < 2) return;
    let t: ReturnType<typeof setInterval>;
    const e = setTimeout(() => {
      setI((n) => (n + 1) % fotos.length);
      t = setInterval(() => setI((n) => (n + 1) % fotos.length), cada);
    }, cada * 0.6 + desfase);
    return () => {
      clearTimeout(e);
      clearInterval(t);
    };
  }, [visible, calma, fotos.length, cada, desfase]);

  return (
    <div ref={caja} className={`relative overflow-hidden ${className}`}>
      <motion.div className="absolute -inset-y-[6%] inset-x-0" style={calma ? undefined : { y }}>
        <AnimatePresence initial={false}>
          <motion.div
            key={fotos[i]}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.12 }}
            animate={{ opacity: 1, scale: visible && !calma ? 1.07 : 1 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 1.1 }, scale: { duration: 7, ease: "linear" } }}
          >
            <Image src={fotos[i]} alt={alt} fill sizes={sizes} className="object-cover" style={{ objectPosition: posicion }} />
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
