"use client";
import { motion } from "framer-motion";
import Image from "next/image";
import { useCallback, useRef } from "react";
import { Boton } from "@/components/ui/Boton";
import { useBar } from "@/context/BarProvider";
import { useAhora } from "@/lib/ganchos";
import { estadoLocal } from "@/lib/local";
import { Humo } from "./Humo";

const FOTO = { ancho: 1200, alto: 1800, posY: 0.32 };
/** Boca de la cachimba en la foto, en tanto por uno */
const BOCA = [0.497, 0.27];
const TITULO = ["Olvídate", "de todo."];

const ir = (id: string) => document.getElementById(id)?.scrollIntoView();

export function Hero() {
  const { libres, listo } = useBar();
  const ahora = useAhora(30_000);
  const local = ahora ? estadoLocal(ahora) : null;
  const marco = useRef<HTMLDivElement>(null);
  const seccion = useRef<HTMLElement>(null);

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
    <section ref={seccion} id="inicio" className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden">
      <motion.div
        ref={marco}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.6 }}
        className="absolute inset-x-0 top-0 h-[84svh] [mask-image:linear-gradient(to_bottom,#000_52%,transparent)] md:left-auto md:h-full md:w-[56%] md:[mask-image:linear-gradient(to_right,transparent,#000_42%)]"
      >
        <Image src="/fotos/hero.webp" alt="Cachimba de cristal sobre la mesa, con el rótulo de Oblivion iluminado al fondo" fill priority sizes="(min-width: 768px) 56vw, 100vw" className="object-cover object-[50%_32%]" />
        <div className="absolute inset-0 bg-linear-to-b from-transparent from-35% via-obsidiana/70 via-65% to-obsidiana md:hidden" />
      </motion.div>

      <div className="relative mx-auto w-full max-w-[88rem] px-5 pb-28 pt-28 sm:px-10 md:pb-24">
        <h1 className="titular text-[clamp(4.1rem,20.5vw,7rem)] md:text-[clamp(7rem,13.2vw,13rem)]" aria-label="Olvídate de todo.">
          {TITULO.map((palabra, i) => (
            <span key={palabra} aria-hidden className={`block ${i ? "italic text-oro-claro md:pl-[0.55em]" : ""}`}>
              {[...palabra].map((l, j) => (
                <motion.span
                  key={j}
                  className="inline-block whitespace-pre"
                  initial={{ opacity: 0, filter: "blur(22px)", y: 22 }}
                  animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                  transition={{ duration: 1.3, delay: 0.45 + (i * 8 + j) * 0.055, ease: [0.16, 1, 0.3, 1] }}
                >
                  {l}
                </motion.span>
              ))}
            </span>
          ))}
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
                    {libres === 0 ? "Completo por ahora" : libres === 1 ? "Queda la última mesa" : libres <= 3 ? `Últimas ${libres} mesas` : `${libres} mesas libres`}
                  </span>
                )}
              </>
            )}
          </p>
        </motion.div>
      </div>
      <Humo origen={origen} />
    </section>
  );
}
