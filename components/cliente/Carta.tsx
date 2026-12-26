"use client";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { Check, ChevronDown, Flame, MapPin, Minus, Plus } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FotoViva } from "@/components/ui/FotoViva";
import { TituloHumo } from "@/components/ui/TituloHumo";
import { useCliente } from "@/context/ClienteProvider";
import { CARTA, CATEGORIAS, conMarca, producto, RUBIO, SABORES } from "@/lib/carta";
import { euros } from "@/lib/formato";
import { PENDIENTE } from "@/lib/pendiente";
import type { CategoriaId, Producto } from "@/lib/tipos";
import { Personalizar, type Eleccion } from "./Personalizar";

const f = (...n: string[]) => n.map((x) => `/fotos/${x}.webp`);
/** Fotos que acompañan a cada categoría */
const AMBIENTE: Record<CategoriaId | "todo", [string[], string[]]> = {
  todo: [f("trio", "barra", "tallado"), f("violeta", "chorro", "cazoletas")],
  mezcla: [f("oro", "trio"), f("violeta", "grabado")],
  shishas: [f("trio", "oro", "tallado"), f("violeta", "grabado")],
  cazoletas: [f("cazoletas", "oro"), f("tallado", "violeta")],
  bebidas: [f("barra", "mojito", "duo"), f("chorro", "hielo")],
};
/** Foto que sigue al cursor al pasar por cada shisha */
const VISTAZO: Record<string, string> = { "mezcla-mes": "grabado", rubio: "violeta", fusion: "trio", negro: "oro", vip: "tallado", "caz-rubio": "cazoletas", "caz-fusion": "cazoletas", "caz-negro": "cazoletas" };

const CARGA = { 1: "Intensidad baja", 2: "Intensidad media", 3: "Intensidad alta" } as const;

export function Carta() {
  const { anadir, unidades, misPedidos } = useCliente();
  const [cat, setCat] = useState<CategoriaId | "todo">("todo");
  const [abierto, setAbierto] = useState<Eleccion | null>(null);
  const pestanas = useRef<HTMLDivElement>(null);
  const info = CATEGORIAS.find((c) => c.id === cat)!;
  const grupos = CATEGORIAS.filter((c) => c.id !== "todo" && (cat === "todo" || c.id === cat));
  // Mientras no haya nada pedido, el primer botón late para que se vea dónde tocar
  const pista = unidades || misPedidos.length ? undefined : CARTA.find((p) => (cat === "todo" || p.cat === cat) && !p.agotado)?.id;

  useEffect(() => {
    const caja = pestanas.current;
    const b = caja?.querySelector<HTMLElement>(`[data-cat="${cat}"]`);
    if (caja && b) caja.scrollTo({ left: b.offsetLeft - caja.clientWidth / 2 + b.clientWidth / 2, behavior: "smooth" });
  }, [cat]);

  const cambiarCat = (id: CategoriaId | "todo") => {
    setCat(id);
    // Con la lista a medias, vuelve al principio de la categoría nueva
    const arriba = document.getElementById("panel-carta")?.getBoundingClientRect().top ?? 0;
    if (arriba < 60) window.scrollTo({ top: window.scrollY + arriba - 130 });
  };

  const elegir = (p: Producto) => {
    if (p.elegir) setAbierto({ producto: p });
    else anadir({ productoId: p.id, nombre: p.nombre, precio: p.precio, cat: p.cat, opciones: [] });
  };

  return (
    <section id="carta" className="relative scroll-mt-20 pb-24 pt-16 md:pb-36 md:pt-24">
      <div className="mx-auto max-w-[88rem] px-5 sm:px-10">
        <TituloHumo texto="Pide *desde aquí.*" className="text-[clamp(3.2rem,14.5vw,7.5rem)]" />
        <Guia />
      </div>

      <div className="sticky top-[4.6rem] z-30 mt-6 sm:top-[5.6rem] sm:mt-8">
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
              onClick={() => cambiarCat(c.id)}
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

            <div className="mt-3 grid gap-10 lg:mt-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
              <div className="order-last grid grid-cols-2 gap-3 lg:sticky lg:order-none lg:top-44 lg:self-start">
                <FotoViva fotos={AMBIENTE[cat][0]} alt="" sizes="(min-width: 1024px) 20vw, 45vw" className="aspect-[4/5] rounded-2xl sm:aspect-[2/3]" />
                <FotoViva fotos={AMBIENTE[cat][1]} alt="" sizes="(min-width: 1024px) 20vw, 45vw" desfase={1700} className="mt-6 aspect-[4/5] rounded-2xl sm:mt-10 sm:aspect-[2/3]" />
              </div>
              <div className="space-y-10">
                {grupos.map((g) => (
                  <section key={g.id} aria-label={g.nombre}>
                    {cat === "todo" && <h3 className="border-b border-oro/40 pb-3 text-lg font-bold text-oro-claro">{g.nombre}</h3>}
                    <Filas lista={CARTA.filter((p) => p.cat === g.id)} pista={pista} elegir={elegir} />
                    {g.id === "shishas" && <Sabores desplegada={cat === "shishas"} pedir={(sabor) => setAbierto({ producto: producto("rubio"), sabor })} />}
                  </section>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <Personalizar eleccion={abierto} cerrar={() => setAbierto(null)} />
    </section>
  );
}

const TOTAL_RUBIO = RUBIO.reduce((s, g) => s + g.sabores.length, 0);

/** Todos los sabores. Los de rubio se piden tocándolos; en la carta completa van plegados para no alejar el resto */
function Sabores({ desplegada, pedir }: { desplegada: boolean; pedir: (sabor: string) => void }) {
  const [abierta, setAbierta] = useState(desplegada);
  return (
    <div className="pt-7">
      <button
        type="button"
        aria-expanded={abierta}
        aria-controls="sabores-rubio"
        onClick={() => setAbierta(!abierta)}
        className="flex min-h-14 w-full items-center justify-between gap-4 rounded-2xl border border-oro/50 px-5 py-3 text-left transition-colors hover:border-oro hover:bg-oro/10"
      >
        <span>
          <span className="block font-bold text-oro-claro">Los {TOTAL_RUBIO} sabores de tabaco rubio</span>
          <span className="mt-0.5 block text-sm text-niebla">Toca uno y pídelo en shisha, {euros(producto("rubio").precio)}</span>
        </span>
        <ChevronDown size={22} aria-hidden className={`shrink-0 text-oro-claro transition-transform duration-300 ${abierta ? "rotate-180" : ""}`} />
      </button>
      {abierta && (
        <dl id="sabores-rubio" className="mt-2">
          {RUBIO.map(({ marca, sabores }) => (
            <div key={marca} className="border-b border-linea py-4 sm:grid sm:grid-cols-[8.5rem_1fr] sm:gap-4">
              <dt className="titular text-xl leading-tight text-hueso sm:pt-2.5">{marca || "Otros sabores"}</dt>
              <dd className="mt-3 flex flex-wrap gap-2 sm:mt-0">
                {sabores.map((s) => (
                  <button key={s} type="button" aria-label={`Pedir shisha de ${conMarca(s, marca)}`} onClick={() => pedir(conMarca(s, marca))} className="min-h-11 rounded-full border border-linea px-4 text-left text-sm font-semibold text-hueso/85 transition-colors hover:border-oro hover:bg-oro/12 hover:text-hueso">
                    {s}
                  </button>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      )}
      <p className="mt-7 text-sm font-semibold">Sabores de fusión y negro</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {SABORES.map((x) => <li key={x} className="rounded-full bg-white/6 px-3.5 py-1.5 text-sm text-hueso/85">{x}</li>)}
      </ul>
    </div>
  );
}

const PASOS = [
  { corto: "Añade", texto: "Añade lo que te apetezca" },
  { corto: "Revisa y envía", texto: "Revisa tu pedido y envíalo" },
  { corto: "A tu mesa", texto: "Te lo llevamos a la mesa" },
];

/** Cómo se pide, en qué paso estás y para qué mesa */
function Guia() {
  const { unidades, misPedidos, mesa, pedirMesa } = useCliente();
  const paso = unidades ? 1 : misPedidos.some((p) => p.estado !== "entregado") ? 2 : 0;
  return (
    <div className="mt-6 flex flex-col gap-4 rounded-3xl border border-oro/35 bg-carbon/70 p-4 sm:p-5 md:mt-8 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
      <ol className="grid grid-cols-3 gap-2 sm:gap-6 lg:flex lg:gap-9">
        {PASOS.map((x, i) => (
          <li key={x.corto} aria-current={i === paso ? "step" : undefined} className={`flex flex-col items-center gap-2 text-center text-sm leading-tight transition-colors duration-500 sm:flex-row sm:gap-3 sm:text-left sm:text-[15px] ${i === paso ? "font-bold text-hueso" : "text-niebla"}`}>
            <span className={`grid size-9 shrink-0 place-items-center rounded-full text-base font-extrabold tabular-nums transition-colors duration-500 ${i === paso ? "bg-oro text-obsidiana" : i < paso ? "bg-oro/25 text-oro-claro" : "border border-linea"}`}>
              {i < paso ? <Check size={17} aria-label="Hecho" /> : i + 1}
            </span>
            <span className="sm:hidden">{x.corto}</span>
            <span className="max-sm:hidden">{x.texto}</span>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => pedirMesa()} className="flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full border border-oro/50 px-5 text-sm font-bold text-oro-claro transition-colors hover:border-oro hover:bg-oro/10">
        <MapPin size={17} aria-hidden />
        {mesa ? <>Pides para la mesa {mesa}<span className="font-medium text-niebla underline underline-offset-4">Cambiar</span></> : "Dinos en qué mesa estás"}
      </button>
    </div>
  );
}

/** Lista de productos. Con ratón, la foto de cada uno sigue al cursor */
function Filas({ lista, pista, elegir }: { lista: Producto[]; pista?: string; elegir: (p: Producto) => void }) {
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
        {lista.map((p, i) => <Fila key={p.id} p={p} i={i} pista={pista === p.id} elegir={elegir} />)}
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

interface Ficha { p: Producto; i: number; pista: boolean; elegir: (p: Producto) => void }

function Fila({ p, i, pista, elegir }: Ficha) {
  const foto = VISTAZO[p.id];
  return (
    <motion.li {...ENTRA} transition={{ duration: 0.7, delay: (i % 5) * 0.06, ease: [0.16, 1, 0.3, 1] }} data-producto={p.id} className="border-b border-linea">
      <div className={`group relative flex items-center gap-3 py-5 sm:gap-4 ${p.agotado ? "opacity-45" : ""}`}>
        {foto && (
          <span className="relative hidden h-24 w-16 shrink-0 overflow-hidden rounded-xl min-[380px]:block lg:hidden">
            <Image src={`/fotos/${foto}.webp`} alt="" fill sizes="80px" className="object-cover" />
          </span>
        )}
        <div className={`min-w-0 flex-1 transition-transform duration-500 ease-humo ${p.agotado ? "" : "lg:group-hover:translate-x-3"}`}>
          <h4 className={`titular text-2xl leading-tight transition-colors sm:text-[1.75rem] ${p.agotado ? "" : "group-hover:text-oro-claro"}`}>{p.nombre}</h4>
          <Detalle p={p} className="mt-1.5" />
          {p.intensidad && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-niebla">
              <span className="flex" aria-hidden>
                {[1, 2, 3].map((n) => (
                  <Flame key={n} size={15} className={n <= p.intensidad! ? "fill-brasa/40 text-brasa" : "text-linea"} />
                ))}
              </span>
              {CARGA[p.intensidad]}
            </p>
          )}
        </div>
        <div className="flex w-[6.75rem] shrink-0 flex-col items-stretch gap-2.5 text-center sm:w-auto sm:flex-row sm:items-center sm:gap-5">
          <Precio p={p} className="text-lg sm:text-base" />
          {!p.agotado && <Pedir p={p} pista={pista} elegir={elegir} className="sm:w-[8.5rem]" />}
        </div>
      </div>
    </motion.li>
  );
}

function Detalle({ p, className }: { p: Producto; className: string }) {
  if (p.desc === undefined) return null;
  return <p className={`text-sm leading-relaxed text-niebla ${className}`}>{p.desc ?? <>Qué lleva: <span className="text-oro-claro">{PENDIENTE}</span></>}</p>;
}

function Precio({ p, className = "" }: { p: Producto; className?: string }) {
  if (p.precio === null) return <span className="text-sm leading-snug text-niebla">Precio: <span className="font-semibold text-oro-claro">{PENDIENTE}</span></span>;
  return <span className={`shrink-0 font-bold tabular-nums ${className}`}>{p.agotado ? "Agotada" : euros(p.precio)}</span>;
}

/** Botón de pedir. Al añadir algo se convierte en contador, y toda la ficha sirve para tocar */
function Pedir({ p, pista, elegir, className = "" }: { p: Producto; pista: boolean; elegir: (p: Producto) => void; className?: string }) {
  const { lineas, cantidad } = useCliente();
  const suyas = lineas.filter((l) => l.productoId === p.id);
  const total = suyas.reduce((s, l) => s + l.cantidad, 0);
  const ultima = suyas.at(-1);
  const signo = "grid size-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-obsidiana/15";

  // Lo que lleva opciones siempre abre su ficha, porque cada uno puede ir distinto
  if (ultima && !p.elegir)
    return (
      <div role="group" aria-label={`Cantidad de ${p.nombre}`} className={`relative z-10 flex min-h-11 items-center justify-between rounded-full bg-oro font-extrabold text-obsidiana ${className}`}>
        <button type="button" aria-label={`Quitar ${p.nombre}`} onClick={() => cantidad(ultima.id, ultima.cantidad - 1)} className={signo}><Minus size={18} aria-hidden /></button>
        <motion.span key={total} initial={{ scale: 1.6 }} animate={{ scale: 1 }} className="tabular-nums" aria-live="polite">{total}</motion.span>
        <button type="button" aria-label={`Añadir otro ${p.nombre}`} onClick={() => elegir(p)} className={signo}><Plus size={18} aria-hidden /></button>
      </div>
    );
  return (
    <button
      type="button"
      aria-label={`${p.elegir ? "Elegir" : "Añadir"} ${p.nombre}, ${euros(p.precio)}`}
      onClick={() => elegir(p)}
      className={`flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-oro px-3 text-sm font-extrabold text-obsidiana transition-colors after:absolute after:inset-0 group-hover:bg-oro-claro ${pista ? "pista" : ""} ${className}`}
    >
      {total ? (
        <><span className="grid size-5 place-items-center rounded-full bg-obsidiana text-xs tabular-nums text-oro-claro">{total}</span>Otra más</>
      ) : (
        <><Plus size={17} strokeWidth={2.6} aria-hidden />{p.elegir ? "Elegir" : "Añadir"}</>
      )}
    </button>
  );
}
