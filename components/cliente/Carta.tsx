"use client";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { Flame, Plus } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FotoViva } from "@/components/ui/FotoViva";
import { Inclinable } from "@/components/ui/Inclinable";
import { TituloHumo } from "@/components/ui/TituloHumo";
import { useCliente } from "@/context/ClienteProvider";
import { CARTA, CATEGORIAS } from "@/lib/carta";
import { euros } from "@/lib/formato";
import type { CategoriaId, Producto } from "@/lib/tipos";
import { Personalizar } from "./Personalizar";

const f = (...n: string[]) => n.map((x) => `/fotos/${x}.webp`);
/** Fotos que acompañan a las categorías sin foto por producto */
const AMBIENTE: Partial<Record<CategoriaId, [string[], string[]]>> = {
  cachimbas: [f("trio", "oro", "tallado"), f("violeta", "shisha-gofre", "grabado")],
  copas: [f("barra", "mojito", "duo"), f("chorro", "margarita-sal")],
  botellas: [f("sala", "trio"), f("batidos", "relieve")],
  "sin-alcohol": [f("mojito", "hielo"), f("batidos", "batido")],
};
/** Foto que sigue al cursor al pasar por cada cachimba */
const VISTAZO: Record<string, string> = { rubio: "violeta", fusion: "trio", negro: "oro", "shisha-gofre": "shisha-gofre", vip: "tallado", "caz-rubio": "cazoletas", "caz-fusion": "cazoletas", "caz-negro": "cazoletas" };

const CARGA = { 1: "Carga suave", 2: "Carga media", 3: "Carga alta" } as const;

export function Carta() {
  const { anadir } = useCliente();
  const [cat, setCat] = useState<CategoriaId>("cachimbas");
  const [abierto, setAbierto] = useState<Producto | null>(null);
  const pestanas = useRef<HTMLDivElement>(null);
  const info = CATEGORIAS.find((c) => c.id === cat)!;
  const lista = CARTA.filter((p) => p.cat === cat);

  useEffect(() => {
    const caja = pestanas.current;
    const b = caja?.querySelector<HTMLElement>(`[data-cat="${cat}"]`);
    if (caja && b) caja.scrollTo({ left: b.offsetLeft - caja.clientWidth / 2 + b.clientWidth / 2, behavior: "smooth" });
  }, [cat]);

  const elegir = (p: Producto) => {
    if (p.elegir) setAbierto(p);
    else anadir({ productoId: p.id, nombre: p.nombre, precio: p.precio, cat: p.cat, opciones: [] });
  };

  return (
    <section id="carta" className="relative scroll-mt-20 pb-24 pt-16 md:pb-36 md:pt-24">
      <div className="mx-auto max-w-[88rem] px-5 sm:px-10">
        <TituloHumo texto="La carta" className="text-[clamp(3.4rem,15vw,7.5rem)]" />
      </div>

      <div className="sticky top-[4.6rem] z-30 mt-8 sm:top-[5.6rem]">
        <div ref={pestanas} className="sin-barra relative mx-auto flex max-w-[88rem] gap-1 overflow-x-auto px-5 py-1 sm:px-10" role="tablist" aria-label="Categorías de la carta">
          {CATEGORIAS.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              data-cat={c.id}
              id={`tab-${c.id}`}
              aria-selected={cat === c.id}
              aria-controls="panel-carta"
              onClick={() => setCat(c.id)}
              className={`cristal relative min-h-11 shrink-0 whitespace-nowrap rounded-full px-5 text-sm font-semibold transition-colors ${cat === c.id ? "text-obsidiana" : "text-hueso/80 hover:text-hueso"}`}
            >
              {cat === c.id && <motion.span layoutId="categoria" className="absolute inset-0 rounded-full bg-oro" transition={{ type: "spring", stiffness: 380, damping: 34 }} />}
              <span className="relative">{c.nombre}</span>
            </button>
          ))}
        </div>
      </div>

      <div id="panel-carta" role="tabpanel" aria-labelledby={`tab-${cat}`} className="mx-auto max-w-[88rem] px-5 sm:px-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={cat}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="pt-7"
          >
            <p className="max-w-[52ch] text-hueso/75">{info.frase}</p>

            {AMBIENTE[cat] ? (
              <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
                <div className="grid grid-cols-2 gap-3 lg:sticky lg:top-44 lg:self-start">
                  <FotoViva fotos={AMBIENTE[cat][0]} alt="" sizes="(min-width: 1024px) 20vw, 45vw" className="aspect-[4/5] rounded-2xl sm:aspect-[2/3]" />
                  <FotoViva fotos={AMBIENTE[cat][1]} alt="" sizes="(min-width: 1024px) 20vw, 45vw" desfase={1700} className="mt-6 aspect-[4/5] sm:mt-10 rounded-2xl sm:aspect-[2/3]" />
                </div>
                <Filas lista={lista} elegir={elegir} />
              </div>
            ) : (
              <ul className={`mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 ${lista.length > 3 ? "lg:grid-cols-4" : "md:grid-cols-3"}`}>
                {lista.map((p, i) => <Tarjeta key={p.id} p={p} i={i} elegir={elegir} />)}
              </ul>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <Personalizar producto={abierto} cerrar={() => setAbierto(null)} />
    </section>
  );
}

/** Lista de productos. Con ratón, la foto de cada uno sigue al cursor */
function Filas({ lista, elegir }: { lista: Producto[]; elegir: (p: Producto) => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const [foto, setFoto] = useState<string | null>(null);
  const x = useSpring(useMotionValue(0), { stiffness: 210, damping: 22 });
  const y = useSpring(useMotionValue(0), { stiffness: 210, damping: 22 });
  return (
    <div
      ref={caja}
      className="relative"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = caja.current!.getBoundingClientRect();
        x.set(e.clientX - r.left - 90);
        y.set(e.clientY - r.top - 250);
        const id = (e.target as HTMLElement).closest<HTMLElement>("[data-producto]")?.dataset.producto;
        setFoto(id ? (VISTAZO[id] ?? null) : null);
      }}
      onPointerLeave={() => setFoto(null)}
    >
      <ul>
        {lista.map((p, i) => <Fila key={p.id} p={p} i={i} elegir={elegir} />)}
      </ul>
      <motion.div aria-hidden style={{ x, y }} className="pointer-events-none absolute left-0 top-0 z-20 hidden h-60 w-44 lg:block">
        <AnimatePresence>
          {foto && (
            <motion.div key={foto} initial={{ opacity: 0, scale: 0.6, rotate: -10 }} animate={{ opacity: 1, scale: 1, rotate: 4 }} exit={{ opacity: 0, scale: 0.7, rotate: 12 }} transition={{ type: "spring", stiffness: 260, damping: 22 }} className="absolute inset-0 overflow-hidden rounded-2xl shadow-[0_30px_70px_-15px_rgb(0_0_0/0.9)]">
              <Image src={`/fotos/${foto}.webp`} alt="" fill sizes="180px" className="object-cover" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

const ENTRA = { initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "0px 0px -6% 0px" } } as const;

function Fila({ p, i, elegir }: { p: Producto; i: number; elegir: (p: Producto) => void }) {
  return (
    <motion.li {...ENTRA} transition={{ duration: 0.7, delay: (i % 5) * 0.06, ease: [0.16, 1, 0.3, 1] }} data-producto={p.id} className="border-b border-linea">
      <button
        type="button"
        disabled={p.agotado}
        onClick={() => elegir(p)}
        className="group flex w-full items-center gap-4 py-5 text-left disabled:cursor-not-allowed disabled:opacity-45"
      >
        <span className="min-w-0 flex-1 transition-transform duration-500 ease-humo group-hover:translate-x-3 group-disabled:group-hover:translate-x-0">
          <span className="titular block text-2xl leading-tight transition-colors group-hover:text-oro-claro group-disabled:group-hover:text-hueso sm:text-[1.75rem]">{p.nombre}</span>
          <span className="mt-1.5 block text-sm leading-relaxed text-niebla">{p.desc}</span>
          {p.intensidad && (
            <span className="mt-2 flex items-center gap-1.5 text-xs text-niebla">
              <span className="flex" aria-hidden>
                {[1, 2, 3].map((n) => (
                  <Flame key={n} size={15} className={n <= p.intensidad! ? "fill-brasa/40 text-brasa" : "text-linea"} />
                ))}
              </span>
              {CARGA[p.intensidad]}
            </span>
          )}
        </span>
        <span className="shrink-0 text-right font-semibold tabular-nums">{p.agotado ? "Agotada" : euros(p.precio)}</span>
        {!p.agotado && <Mas />}
      </button>
    </motion.li>
  );
}

function Tarjeta({ p, i, elegir }: { p: Producto; i: number; elegir: (p: Producto) => void }) {
  return (
    <motion.li {...ENTRA} transition={{ duration: 0.8, delay: i * 0.09, ease: [0.16, 1, 0.3, 1] }}>
      <button type="button" onClick={() => elegir(p)} className="group block w-full text-left">
        <Inclinable className="overflow-hidden rounded-2xl bg-carbon">
          <FotoViva fotos={[p.foto, p.detalle].filter((x) => x !== undefined)} alt="" sizes="(min-width: 1024px) 22vw, 46vw" desfase={i * 700} className="aspect-[4/5]" />
          <span className="absolute bottom-3 right-3"><Mas /></span>
        </Inclinable>
        <span className="mt-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
          <span className="titular text-xl leading-tight transition-colors group-hover:text-oro-claro sm:text-2xl">{p.nombre}</span>
          <span className="shrink-0 text-sm font-semibold tabular-nums">{euros(p.precio)}</span>
        </span>
        <span className="mt-1.5 block text-sm leading-relaxed text-niebla">{p.desc}</span>
      </button>
    </motion.li>
  );
}

const Mas = () => (
  <span className="grid size-11 shrink-0 place-items-center rounded-full border border-hueso/20 bg-obsidiana/70 text-hueso transition-all duration-500 ease-humo group-hover:rotate-90 group-hover:border-oro group-hover:bg-oro group-hover:text-obsidiana">
    <Plus size={18} aria-hidden />
  </span>
);
