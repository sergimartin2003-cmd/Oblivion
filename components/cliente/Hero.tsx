"use client";
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { Boton } from "@/components/ui/Boton";
import { useBar } from "@/context/BarProvider";
import { useAhora, useCalma } from "@/lib/ganchos";
import { estadoLocal, LOCAL } from "@/lib/local";
import { PENDIENTE } from "@/lib/pendiente";
import { Chispas } from "./Chispas";
import { Humo } from "./Humo";

const FOTO = { ancho: 1200, alto: 1800, posY: 0.32 };
/** Boca de la cachimba en la foto, en tanto por uno */
const BOCA = [0.497, 0.27];
const FINALES = ["de todo.", "del lunes.", "de tu ex.", "del móvil.", "del reloj."];

const ir = (id: string) => document.getElementById(id)?.scrollIntoView();

export function Hero() {
  const { libres, listo } = useBar();
  const ahora = useAhora(30_000);
  const local = ahora ? estadoLocal(ahora) : null;
  const marco = useRef<HTMLDivElement>(null);
  const seccion = useRef<HTMLElement>(null);

  const calma = useCalma();
  const [final, setFinal] = useState(0);

  // La segunda línea va cambiando mientras se ve la portada
  useEffect(() => {
    if (calma) return;
    const i = setInterval(() => {
      if (!document.hidden && window.scrollY < window.innerHeight * 0.6) setFinal((n) => (n + 1) % FINALES.length);
    }, 3600);
    return () => clearInterval(i);
  }, [calma]);

  // La foto se mueve con el ratón y se queda atrás al bajar
  const px = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const py = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const { scrollYProgress } = useScroll({ target: seccion, offset: ["start start", "end start"] });
  const baja = useTransform(scrollYProgress, [0, 1], [0, 130]);
  const y = useTransform(() => baja.get() + py.get());
  const textoY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const mirar = (e: PointerEvent) => {
    if (calma || e.pointerType !== "mouse") return;
    px.set((0.5 - e.clientX / window.innerWidth) * 34);
    py.set((0.5 - e.clientY / window.innerHeight) * 22);
  };

  // Sigue a la boca de la cachimba aunque la foto se recorte de otra forma en cada pantalla
  const origen = useCallback((): [number, number] => {
    const m = marco.current?.getBoundingClientRect();
    const s = seccion.current?.getBoundingClientRect();
    if (!m || !s) return [0, 0];
    const e = Math.max(m.width / FOTO.ancho, m.height / FOTO.alto);
    const [fw, fh] = [FOTO.ancho * e, FOTO.alto * e];
    return [
      m.left - s.left + (m.width - fw) / 2 + fw * BOCA[0],
      m.top - s.top + (m.height - fh) * FOTO.posY + fh * BOCA[1],
    ];
  }, []);

  return (
    <section ref={seccion} id="inicio" onPointerMove={mirar} className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden">
      <motion.div
        ref={marco}
        initial={{ opacity: 0, scale: 1.18 }}
        animate={{ opacity: 1, scale: 1.06 }}
        transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1] }}
        style={{ x: px, y }}
        className="absolute inset-x-0 top-0 h-[84svh] [mask-image:linear-gradient(to_bottom,#000_52%,transparent)] md:left-auto md:h-full md:w-[56%] md:[mask-image:linear-gradient(to_right,transparent,#000_42%)]"
      >
        <Image src="/fotos/hero.webp" alt="Cachimba de cristal sobre la mesa, con el rótulo de Oblivion iluminado al fondo" fill priority sizes="(min-width: 768px) 56vw, 100vw" className="object-cover object-[50%_32%]" />
        <div aria-hidden className="neon absolute inset-0 bg-[radial-gradient(75%_42%_at_62%_4%,rgb(70_200_236/0.5),transparent_72%)] mix-blend-screen" />
        <div aria-hidden className="neon absolute inset-0 bg-[radial-gradient(45%_24%_at_50%_72%,rgb(236_60_110/0.35),transparent_75%)] mix-blend-screen [animation-delay:-3.1s] [animation-duration:5s]" />
        <div className="absolute inset-0 bg-linear-to-b from-transparent from-35% via-obsidiana/70 via-65% to-obsidiana md:hidden" />
      </motion.div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-obsidiana to-transparent" />

      <Chispas />
      <motion.div style={calma ? undefined : { y: textoY }} className="relative mx-auto w-full max-w-[88rem] px-5 pb-28 pt-28 sm:px-10 md:pb-24">
        <h1 className="titular text-[clamp(4.1rem,20.5vw,7rem)] md:text-[clamp(7rem,13.2vw,13rem)]" aria-label="Olvídate de todo.">
          <Letras texto="Olvídate" retraso={0.45} />
          <span aria-hidden className="relative block italic text-oro-claro md:pl-[0.55em]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={final} className="block whitespace-nowrap" exit={{ opacity: 0, filter: "blur(20px)", y: -30, transition: { duration: 0.5, ease: [0.5, 0, 0.75, 0] } }}>
                <Letras texto={FINALES[final]} retraso={final ? 0 : 0.85} />
              </motion.span>
            </AnimatePresence>
          </span>
        </h1>
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 1.35, ease: [0.16, 1, 0.3, 1] }}>
          <p className="mt-5 max-w-[34ch] text-[17px] leading-relaxed text-hueso/80 md:mt-8 md:text-lg">
            Cachimbas, copas y gofres en Sant Boi. Pide desde el sofá y te lo llevamos a la mesa.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-2 sm:gap-3">
            <Boton className="flex-auto whitespace-nowrap px-3 text-sm sm:flex-none sm:px-6 sm:text-[15px]" onClick={() => ir("carta")}>Pedir a la mesa</Boton>
            <Boton variante="linea" className="flex-auto whitespace-nowrap px-3 text-sm sm:flex-none sm:px-6 sm:text-[15px]" onClick={() => ir("ruleta")}>Ruleta de cachimbas</Boton>
          </div>
          <p className="mt-7 flex min-h-5 flex-wrap items-center gap-x-3 gap-y-1 text-sm text-hueso/75" aria-live="polite">
            {local && listo && (
              <>
                <span className={`size-2 rounded-full ${local.abierto ? "latido bg-led shadow-[0_0_12px_var(--color-led)]" : "bg-niebla"}`} aria-hidden />
                <span>{local.texto}</span>
                {local.abierto && (
                  <span className="text-oro-claro">
                    {!LOCAL.mesasConfirmadas ? `Mesas libres: ${PENDIENTE}` : libres === 0 ? "Completo por ahora" : libres === 1 ? "Queda la última mesa" : libres <= 3 ? `Últimas ${libres} mesas` : `${libres} mesas libres`}
                  </span>
                )}
              </>
            )}
          </p>
        </motion.div>
      </motion.div>
      <Humo origen={origen} cantidad={64} />
    </section>
  );
}

/** Cada letra se condensa desde el humo */
function Letras({ texto, retraso }: { texto: string; retraso: number }) {
  return (
    <span aria-hidden className="block">
      {[...texto].map((l, j) => (
        <motion.span
          key={j}
          className="inline-block whitespace-pre"
          initial={{ opacity: 0, filter: "blur(22px)", y: 22 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          transition={{ duration: 1.1, delay: retraso + j * 0.05, ease: [0.16, 1, 0.3, 1] }}
        >
          {l}
        </motion.span>
      ))}
    </span>
  );
}
