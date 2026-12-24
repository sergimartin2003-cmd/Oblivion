"use client";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import Image from "next/image";
import { useRef, useState } from "react";
import { hora } from "@/lib/local";
import { useCalma } from "@/lib/ganchos";

/** De la apertura a las 18:00 al cierre de viernes y sábado a las 3:00 */
const INICIO = 1080;
const FIN = 1620;

const MOMENTOS = [
  { desde: 1080, texto: "Abrimos y ya huele a gofre." },
  { desde: 1180, texto: "Primera ronda en la barra." },
  { desde: 1300, texto: "Sale la cachimba. Nadie mira el móvil." },
  { desde: 1420, texto: "«La última y nos vamos.»" },
  { desde: 1530, texto: "Nadie se ha ido. ¿Qué día es?" },
];

interface Foto { src: string; alt: string; x: number; mx: number; ancho: number; entra: number; dura: number; giro: number; delante?: boolean }

const f = (src: string, alt: string, x: number, mx: number, ancho: number, entra: number, dura: number, giro: number, delante = false): Foto => ({ src: `/fotos/${src}.webp`, alt, x, mx, ancho, entra, dura, giro, delante });

// x y mx: posición en escritorio y móvil, en % del ancho
const FOTOS: Foto[] = [
  f("gofre-caramelo", "Gofre con caramelo y nata", 7, -6, 21, -0.17, 0.34, -5),
  f("batido-macro", "Batido con chocolate y nata", 71, 56, 19, -0.08, 0.32, 4, true),
  f("batidos", "Seis batidos en la mesa con luz azul", 40, 2, 17, 0.05, 0.36, 2),
  f("chorro", "Sirope cayendo en un cóctel de naranja", 74, 50, 22, 0.14, 0.32, -3, true),
  f("barra", "Tres cócteles en la barra", 9, -8, 20, 0.21, 0.36, 5),
  f("hielo", "Hielo picado en un cóctel rosa", 38, 46, 22, 0.31, 0.3, -2, true),
  f("cazoletas", "Tres cazoletas de barro sobre la mesa", 70, -4, 20, 0.38, 0.34, 4),
  f("tallado", "Base de cachimba de cristal tallado", 6, 52, 21, 0.45, 0.32, -4, true),
  f("trio", "Tres cachimbas en un reservado", 43, 0, 18, 0.54, 0.34, 3),
  f("margarita-sal", "Margarita con sal y limón", 76, 55, 18, 0.61, 0.32, -5, true),
  f("violeta", "Cachimba violeta y dorada", 12, -5, 19, 0.68, 0.32, 4),
  f("relieve", "Pared de relieve con luz turquesa", 58, 38, 28, 0.77, 0.36, -2),
];

export function Noche() {
  const seccion = useRef<HTMLElement>(null);
  const calma = useCalma();
  const { scrollYProgress } = useScroll({ target: seccion, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const cifras = useRef<(HTMLSpanElement | null)[]>([]);
  const [momento, setMomento] = useState(0);

  // El reloj se escribe directamente en el DOM: cambia en cada fotograma y no hace falta repintar React
  useMotionValueEvent(p, "change", (v) => {
    const min = Math.round(INICIO + Math.min(1, Math.max(0, v)) * (FIN - INICIO));
    const t = hora(min).padStart(5, "0");
    [0, 1, 3, 4].forEach((k, i) => {
      const e = cifras.current[i];
      if (e && e.textContent !== t[k]) e.textContent = t[k];
    });
    const m = MOMENTOS.findLastIndex((x) => min >= x.desde);
    setMomento(Math.max(0, m));
  });

  const ambar = useTransform(p, [0, 0.25, 0.4], [1, 0.7, 0]);
  const neon = useTransform(p, [0.25, 0.45, 0.7, 0.85], [0, 1, 0.8, 0]);
  const rosa = useTransform(p, [0.65, 0.85, 1], [0, 1, 0.6]);

  if (calma) return <NocheQuieta />;

  const cifra = (i: number, ini: string) => (
    <span ref={(e) => { cifras.current[i] = e; }} className="inline-block w-[0.6em] text-center">{ini}</span>
  );

  return (
    <section ref={seccion} id="noche" aria-label="Una noche en Oblivion, de las 18:00 a las 3:00" className="relative h-[460vh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.div aria-hidden style={{ opacity: ambar }} className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_100%,rgb(212_140_55/0.38),transparent_70%)]" />
        <motion.div aria-hidden style={{ opacity: neon }} className="absolute inset-0 bg-[radial-gradient(100%_70%_at_50%_0%,rgb(70_200_236/0.30),transparent_70%)]" />
        <motion.div aria-hidden style={{ opacity: rosa }} className="absolute inset-0 bg-[radial-gradient(90%_80%_at_85%_20%,rgb(236_60_110/0.28),transparent_65%)]" />

        {FOTOS.filter((x) => !x.delante).map((x) => <Sube key={x.src} foto={x} p={p} />)}

        <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
          <p aria-hidden className="titular flex items-center whitespace-nowrap text-[clamp(7rem,33vw,30rem)] leading-none text-hueso drop-shadow-[0_10px_50px_rgb(0_0_0/0.6)]">
            {cifra(0, "1")}
            {cifra(1, "8")}
            <span className="latido -mx-[0.06em] -translate-y-[0.06em]">:</span>
            {cifra(2, "0")}
            {cifra(3, "0")}
          </p>
        </div>

        {FOTOS.filter((x) => x.delante).map((x) => <Sube key={x.src} foto={x} p={p} />)}

        <div className="absolute inset-x-0 bottom-0 z-30 bg-linear-to-t from-obsidiana via-obsidiana/75 to-transparent px-5 pb-32 pt-24 text-center md:pb-20">
          <AnimatePresence mode="wait">
            <motion.p
              key={momento}
              initial={{ opacity: 0, y: 20, filter: "blur(12px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -16, filter: "blur(12px)" }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="titular mx-auto max-w-[20ch] text-balance text-[clamp(1.9rem,7vw,3.6rem)] italic leading-[1.05] text-oro-claro"
            >
              {MOMENTOS[momento].texto}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/** Cada foto sube a su ritmo, meciéndose, como el humo */
function Sube({ foto, p }: { foto: Foto; p: MotionValue<number> }) {
  const tramo = [foto.entra, foto.entra + foto.dura];
  const y = useTransform(p, tramo, ["105vh", "-115vh"], { clamp: true });
  const x = useTransform(p, (v) => Math.sin(((v - foto.entra) / foto.dura) * 5 + foto.giro) * 22);
  const rotate = useTransform(p, tramo, [foto.giro, -foto.giro * 0.6]);
  return (
    <motion.div
      style={{ y, x, rotate, "--x": `${foto.x}%`, "--mx": `${foto.mx}%`, "--w": `${foto.ancho}vw` } as never}
      className={`absolute left-[var(--mx)] top-0 w-[50vw] will-change-transform md:left-[var(--x)] md:w-[var(--w)] ${foto.delante ? "z-20" : ""}`}
    >
      <div className={`relative overflow-hidden rounded-2xl shadow-[0_40px_80px_-20px_rgb(0_0_0/0.8)] ${/hielo|relieve/.test(foto.src) ? "aspect-[4/3]" : "aspect-[3/4]"}`}>
        <Image src={foto.src} alt={foto.alt} fill sizes="(min-width: 768px) 24vw, 50vw" className="object-cover" />
      </div>
    </motion.div>
  );
}

function NocheQuieta() {
  return (
    <section id="noche" className="mx-auto max-w-[88rem] px-5 py-20 sm:px-10">
      <h2 className="titular text-6xl">De 18:00 a 3:00</h2>
      <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {FOTOS.map((x) => (
          <li key={x.src} className="relative aspect-[3/4] overflow-hidden rounded-2xl">
            <Image src={x.src} alt={x.alt} fill sizes="(min-width: 768px) 24vw, 50vw" className="object-cover" />
          </li>
        ))}
      </ul>
    </section>
  );
}
