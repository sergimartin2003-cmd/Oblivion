"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Flame, Plus } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useCliente } from "@/context/ClienteProvider";
import { CARTA, CATEGORIAS } from "@/lib/carta";
import { euros } from "@/lib/formato";
import type { CategoriaId, Producto } from "@/lib/tipos";
import { Personalizar } from "./Personalizar";

const CARGA = { 1: "Carga suave", 2: "Carga media", 3: "Carga alta" } as const;

export function Carta() {
  const { anadir } = useCliente();
  const [cat, setCat] = useState<CategoriaId>("cachimbas");
  const [abierto, setAbierto] = useState<Producto | null>(null);
  const pestanas = useRef<HTMLDivElement>(null);
  const info = CATEGORIAS.find((c) => c.id === cat)!;
  const lista = CARTA.filter((p) => p.cat === cat);
  const conFoto = lista.filter((p) => p.foto);
  const filas = lista.filter((p) => !p.foto);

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
        <h2 className="titular text-[clamp(3.4rem,15vw,7.5rem)]">La carta</h2>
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

            {cat === "cachimbas" ? (
              <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
                <div className="grid grid-cols-2 gap-3 lg:sticky lg:top-44 lg:self-start">
                  <Foto src="/fotos/trio.webp" alt="Tres cachimbas de cristal tallado sobre una mesa de madera" />
                  <Foto src="/fotos/violeta.webp" alt="Cachimba violeta y cachimba dorada junto a la pared de relieve" />
                </div>
                <ul>{lista.map((p) => <Fila key={p.id} p={p} elegir={elegir} />)}</ul>
              </div>
            ) : (
              <>
                {conFoto.length > 0 && (
                  <ul className={`mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 ${conFoto.length > 3 ? "lg:grid-cols-4" : "md:grid-cols-3"}`}>
                    {conFoto.map((p) => <Tarjeta key={p.id} p={p} elegir={elegir} />)}
                  </ul>
                )}
                {filas.length > 0 && <ul className="mt-6 max-w-4xl">{filas.map((p) => <Fila key={p.id} p={p} elegir={elegir} />)}</ul>}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <Personalizar producto={abierto} cerrar={() => setAbierto(null)} />
    </section>
  );
}

function Foto({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="relative aspect-[2/3] overflow-hidden rounded-2xl last:mt-10">
      <Image src={src} alt={alt} fill sizes="(min-width: 1024px) 20vw, 45vw" className="object-cover" />
    </div>
  );
}

function Fila({ p, elegir }: { p: Producto; elegir: (p: Producto) => void }) {
  return (
    <li className="border-b border-linea">
      <button
        type="button"
        disabled={p.agotado}
        onClick={() => elegir(p)}
        className="group flex w-full items-center gap-4 py-5 text-left disabled:cursor-not-allowed disabled:opacity-45"
      >
        <span className="min-w-0 flex-1">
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
    </li>
  );
}

function Tarjeta({ p, elegir }: { p: Producto; elegir: (p: Producto) => void }) {
  return (
    <li>
      <button type="button" onClick={() => elegir(p)} className="group block w-full text-left">
        <span className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-carbon">
          <Image src={p.foto!} alt="" fill sizes="(min-width: 1024px) 22vw, 46vw" className="object-cover transition-transform duration-[1.2s] ease-humo group-hover:scale-105" />
          <span className="absolute bottom-3 right-3"><Mas /></span>
        </span>
        <span className="mt-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
          <span className="titular text-xl leading-tight transition-colors group-hover:text-oro-claro sm:text-2xl">{p.nombre}</span>
          <span className="shrink-0 text-sm font-semibold tabular-nums">{euros(p.precio)}</span>
        </span>
        <span className="mt-1.5 block text-sm leading-relaxed text-niebla">{p.desc}</span>
      </button>
    </li>
  );
}

const Mas = () => (
  <span className="grid size-11 shrink-0 place-items-center rounded-full border border-hueso/20 bg-obsidiana/70 text-hueso transition-colors duration-300 group-hover:border-oro group-hover:bg-oro group-hover:text-obsidiana">
    <Plus size={18} aria-hidden />
  </span>
);
