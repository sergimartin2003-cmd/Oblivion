"use client";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { Check, Flame, MapPin, Minus, Plus } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FotoViva } from "@/components/ui/FotoViva";
import { TituloHumo } from "@/components/ui/TituloHumo";
import { useCliente } from "@/context/ClienteProvider";
import { useMenu } from "@/context/MenuProvider";
import { conMarca, FAMILIAS, NOMBRE_CAZOLETA, VISTAS, type Vista } from "@/lib/carta";
import { euros } from "@/lib/formato";
import { agrupar, buscar, saboresDe } from "@/lib/menu";
import { PENDIENTE } from "@/lib/pendiente";
import type { Menu, Producto, Sabor, Tabaco } from "@/lib/tipos";

const f = (...n: string[]) => n.map((x) => `/fotos/${x}.webp`);
/** Fotos que acompañan a cada categoría */
const AMBIENTE: Record<Vista, [string[], string[]]> = {
  todo: [f("trio", "barra", "tallado"), f("violeta", "chorro", "cazoletas")],
  shishas: [f("trio", "oro", "tallado"), f("violeta", "grabado")],
  sabores: [f("cazoletas", "oro"), f("tallado", "violeta")],
  bebidas: [f("barra", "mojito", "duo"), f("chorro", "hielo", "batido")],
  comida: [f("gofre-caramelo", "tarta"), f("gofre", "shisha-gofre")],
};
/** Foto que sigue al cursor al pasar por cada shisha */
const VISTAZO: Record<string, string> = { "mezcla-mes": "grabado", rubio: "violeta", fusion: "trio", negro: "oro", vip: "tallado", cazoletas: "cazoletas" };

const CARGA = { 1: "Intensidad baja", 2: "Intensidad media", 3: "Intensidad alta" } as const;

/** Lo que sale en cada pestaña. En «Toda la carta» van todas, y las bebidas al final porque son las que más ocupan */
const PARTES: { id: Exclude<Vista, "todo"> | "mes"; en: Vista[]; titulo: string }[] = [
  { id: "mes", en: ["todo", "shishas"], titulo: "Shisha del mes" },
  { id: "shishas", en: ["todo", "shishas"], titulo: "Shishas" },
  { id: "sabores", en: ["todo", "shishas", "sabores"], titulo: "Sabores de shisha" },
  { id: "comida", en: ["todo", "comida"], titulo: "Comida" },
  { id: "bebidas", en: ["todo", "bebidas"], titulo: "Bebidas" },
];

/** Las tres cazoletas de cambio salen en una sola fila: el tabaco se elige dentro */
function filasDe(menu: Menu, parte: (typeof PARTES)[number]["id"]): Producto[] {
  if (parte === "mes") return menu.productos.filter((p) => p.cat === "mezcla");
  if (parte !== "shishas") return menu.productos.filter((p) => p.cat === parte);
  const caz = menu.productos.filter((p) => p.cat === "cazoletas");
  const hay = caz.filter((p) => !p.agotado);
  const precios = hay.map((p) => p.precio).filter((n) => n !== null);
  return [
    ...menu.productos.filter((p) => p.cat === "shishas"),
    { ...(hay[0] ?? caz[0]), id: "cazoletas", nombre: NOMBRE_CAZOLETA, desc: "Para alargar la sesión sin cambiar de cachimba.", precio: precios.length ? Math.min(...precios) : null, agotado: !hay.length },
  ];
}

export function Carta() {
  const { anadir, unidades, misPedidos, elegir: abrir } = useCliente();
  const { menu } = useMenu();
  const [cat, setCat] = useState<Vista>("todo");
  const [tabaco, setTabaco] = useState<Tabaco>("rubio");
  const pestanas = useRef<HTMLDivElement>(null);
  const info = VISTAS.find((c) => c.id === cat)!;
  const partes = PARTES.filter((p) => p.en.includes(cat)).map((p) => ({ ...p, filas: p.id === "sabores" ? [] : filasDe(menu, p.id) }));
  // Mientras no haya nada pedido, el primer botón late para que se vea dónde tocar
  const pista = unidades || misPedidos.length ? undefined : partes.flatMap((p) => p.filas).find((p) => !p.agotado)?.id;

  useEffect(() => {
    const caja = pestanas.current;
    const b = caja?.querySelector<HTMLElement>(`[data-cat="${cat}"]`);
    if (caja && b) caja.scrollTo({ left: b.offsetLeft - caja.clientWidth / 2 + b.clientWidth / 2, behavior: "smooth" });
  }, [cat]);

  const cambiarCat = (id: Vista) => {
    setCat(id);
    // Con la lista a medias, vuelve al principio de la categoría nueva
    const arriba = document.getElementById("panel-carta")?.getBoundingClientRect().top ?? 0;
    if (arriba < 60) window.scrollTo({ top: window.scrollY + arriba - 130 });
  };

  const elegir = (p: Producto) => {
    // La fila de la cazoleta es un resumen: se abre con la primera que quede
    if (p.id === "cazoletas") abrir({ producto: menu.productos.find((x) => x.cat === "cazoletas" && !x.agotado)! });
    else if (p.elegir) abrir({ producto: p });
    else anadir({ productoId: p.id, nombre: p.nombre, precio: p.precio, cat: p.cat, opciones: p.cat === "mezcla" && p.nombre !== "Shisha del mes" ? ["Shisha del mes"] : [], usa: [p.id] });
    if (p.tabaco === "rubio" || p.tabaco === "negro") setTabaco(p.tabaco);
  };

  return (
    <section id="carta" className="relative scroll-mt-20 pb-24 pt-16 md:pb-36 md:pt-24">
      <div className="mx-auto max-w-[88rem] px-5 sm:px-10">
        <TituloHumo texto="Pide *desde aquí.*" className="text-[clamp(3.2rem,14.5vw,7.5rem)]" />
        <Guia />
      </div>

      <div className="sticky top-[4.6rem] z-30 mt-6 sm:top-[5.6rem] sm:mt-8">
        <div ref={pestanas} className="sin-barra relative mx-auto flex max-w-[88rem] gap-1 overflow-x-auto px-5 py-1 sm:px-10" role="tablist" aria-label="Categorías de la carta">
          {VISTAS.map((c) => (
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
                {partes.map((p) => (
                  <section key={p.id} aria-label={p.titulo}>
                    {partes.length > 1 && <h3 className="border-b border-oro/40 pb-3 text-lg font-bold text-oro-claro">{p.titulo}</h3>}
                    {p.id === "sabores" ? <Sabores tabaco={tabaco} cambiar={setTabaco} /> : p.id === "bebidas" ? <Bebidas lista={p.filas} pista={pista} elegir={elegir} /> : <Filas lista={p.filas} pista={pista} elegir={elegir} />}
                  </section>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

/** Las bebidas por familias. Las que solo son un nombre y un precio van en fichas, para que quepan todas */
function Bebidas({ lista, pista, elegir }: { lista: Producto[]; pista?: string; elegir: (p: Producto) => void }) {
  const familias = FAMILIAS.map((f, i) => ({ ...f, id: `bebidas-${i}`, suyas: lista.filter((p) => f.grupos.includes(p.grupo ?? "")) })).filter((f) => f.suyas.length);
  return (
    <>
      <nav aria-label="Tipos de bebida" className="-ml-3 flex flex-wrap pt-3">
        {familias.map((f) => (
          <a key={f.id} href={`#${f.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(f.id)?.scrollIntoView(); }} className="flex min-h-11 items-center rounded-full px-3 text-sm font-semibold text-oro-claro underline decoration-oro/40 underline-offset-4 transition-colors hover:decoration-oro">
            {f.nombre}
          </a>
        ))}
      </nav>
      {familias.map((f) => (
        <section key={f.id} id={f.id} aria-label={f.nombre} className="scroll-mt-36 pt-6 sm:scroll-mt-44">
          <h4 className="text-base font-bold text-hueso/90">{f.nombre}</h4>
          {f.ayuda && <p className="mt-1 text-sm text-niebla">{f.ayuda}</p>}
          {f.fichas ? <Fichas grupos={f.grupos} lista={f.suyas} elegir={elegir} /> : <Filas lista={f.suyas} pista={pista} elegir={elegir} />}
        </section>
      ))}
    </>
  );
}

function Fichas({ grupos, lista, elegir }: { grupos: string[]; lista: Producto[]; elegir: (p: Producto) => void }) {
  const { lineas } = useCliente();
  const varios = grupos.length > 1;
  return (
    <dl className={varios ? "" : "pt-3"}>
      {grupos.map((g) => {
        const suyas = lista.filter((p) => p.grupo === g);
        if (!suyas.length) return null;
        return (
          <div key={g} className={`border-b border-linea ${varios ? "py-4 sm:grid sm:grid-cols-[8.5rem_1fr] sm:gap-4" : "pb-5"}`}>
            <dt className={varios ? "titular text-xl leading-tight text-hueso sm:pt-2.5" : "sr-only"}>{g}</dt>
            <dd className={`flex flex-wrap gap-2 ${varios ? "mt-3 sm:mt-0" : ""}`}>
              {suyas.map((p) => {
                const van = lineas.filter((l) => l.productoId === p.id).reduce((s, l) => s + l.cantidad, 0);
                return (
                  <button key={p.id} type="button" data-producto={p.id} disabled={p.agotado} aria-label={`${p.elegir ? "Elegir" : "Añadir"} ${p.nombre}, ${p.agotado ? "agotado" : euros(p.precio)}${van ? `. Llevas ${van}` : ""}`} onClick={() => elegir(p)} className={`flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-left text-sm font-semibold transition-colors disabled:text-niebla/60 enabled:hover:border-oro enabled:hover:bg-oro/12 ${van ? "border-oro bg-oro/12 text-hueso" : "border-linea text-hueso/85"}`}>
                    {van ? <span className="grid size-5 shrink-0 place-items-center rounded-full bg-oro text-xs font-extrabold tabular-nums text-obsidiana">{van}</span> : !p.agotado && <Plus size={15} strokeWidth={2.6} aria-hidden className="-ml-0.5 shrink-0 text-oro" />}
                    <span>{p.nombre}</span>
                    <span className="shrink-0 font-medium tabular-nums text-niebla">{p.agotado ? "Agotado" : p.precio === null ? "" : euros(p.precio)}</span>
                  </button>
                );
              })}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

const NOMBRES = { rubio: "Cachimba rubia", negro: "Cachimba negra" } as const;

/** Todos los sabores que quedan, separados por tabaco. Se piden tocándolos */
function Sabores({ tabaco, cambiar }: { tabaco: Tabaco; cambiar: (t: Tabaco) => void }) {
  const { elegir } = useCliente();
  const { menu } = useMenu();
  const lista = saboresDe(menu, tabaco);
  const grupos = agrupar(lista);
  const shisha = buscar(menu, tabaco);
  const pedir = shisha && !shisha.agotado ? (s: Sabor) => elegir({ producto: shisha, sabor: s.id }) : null;
  return (
    <div className="pt-5">
      <div role="group" aria-label="Tipo de tabaco" className="grid grid-cols-2 gap-1 rounded-2xl border border-oro/40 bg-carbon/70 p-1">
        {(["rubio", "negro"] as const).map((t) => (
          <button key={t} type="button" aria-pressed={tabaco === t} onClick={() => cambiar(t)} className="relative min-h-14 rounded-xl px-2 text-hueso/80 transition-colors hover:text-hueso aria-pressed:text-obsidiana">
            {tabaco === t && <motion.span layoutId="tabaco-lista" className="absolute inset-0 rounded-xl bg-oro" transition={{ type: "spring", stiffness: 380, damping: 34 }} />}
            <span className="relative block font-bold">{NOMBRES[t]}</span>
            <span className="relative block text-xs font-medium tabular-nums opacity-80">{saboresDe(menu, t).length} sabores</span>
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm text-niebla" aria-live="polite">
        {!lista.length ? "Ahora mismo no queda ninguno." : pedir ? `Toca un sabor y pídelo en ${NOMBRES[tabaco].toLowerCase()}${shisha!.precio === null ? "" : `, ${euros(shisha!.precio)}`}.` : `La ${NOMBRES[tabaco].toLowerCase()} está agotada ahora mismo.`}
      </p>
      <dl className="mt-1">
        {grupos.map((g) => (
          <div key={g.titulo} className={`border-b border-linea py-4 last:border-0 ${grupos.length > 1 ? "sm:grid sm:grid-cols-[8.5rem_1fr] sm:gap-4" : ""}`}>
            <dt className={grupos.length > 1 ? "titular text-xl leading-tight text-hueso sm:pt-2.5" : "sr-only"}>{g.titulo}</dt>
            <dd className={`flex flex-wrap gap-2 ${grupos.length > 1 ? "mt-3 sm:mt-0" : ""}`}>
              {g.sabores.map((s) => (
                <button key={s.id} type="button" disabled={!pedir} aria-label={`Pedir ${NOMBRES[tabaco].toLowerCase()} de ${conMarca(s)}`} onClick={() => pedir?.(s)} className="min-h-11 rounded-full border border-linea px-4 py-2 text-left text-sm font-semibold text-hueso/85 transition-colors enabled:hover:border-oro enabled:hover:bg-oro/12 enabled:hover:text-hueso">
                  {s.nombre}
                </button>
              ))}
            </dd>
          </div>
        ))}
      </dl>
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
          <h4 aria-level={p.grupo ? 5 : 4} className={`titular text-2xl leading-tight transition-colors sm:text-[1.75rem] ${p.agotado ? "" : "group-hover:text-oro-claro"}`}>{p.nombre}{p.nuevo && " "}{p.nuevo && <span className="inline-block rounded-full bg-led/15 px-2.5 py-0.5 align-middle font-sans text-xs font-bold tracking-normal text-led">Nuevo</span>}</h4>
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
  // Sin descripción, cuenta entre qué se puede elegir
  const texto = p.desc || p.variantes?.join(", ");
  return texto ? <p className={`text-sm leading-relaxed text-niebla ${className}`}>{texto}</p> : null;
}

function Precio({ p, className = "" }: { p: Producto; className?: string }) {
  if (p.agotado) return <span className={`shrink-0 font-bold text-niebla ${className}`}>Agotado</span>;
  if (p.precio === null) return <span className="text-sm leading-snug text-niebla">Precio: <span className="font-semibold text-oro-claro">{PENDIENTE}</span></span>;
  return <span className={`shrink-0 font-bold tabular-nums ${className}`}>{p.id === "cazoletas" && <span className="text-sm font-medium text-niebla">Desde </span>}{euros(p.precio)}</span>;
}

/** Botón de pedir. Al añadir algo se convierte en contador, y toda la ficha sirve para tocar */
function Pedir({ p, pista, elegir, className = "" }: { p: Producto; pista: boolean; elegir: (p: Producto) => void; className?: string }) {
  const { lineas, cantidad } = useCliente();
  const suyas = lineas.filter((l) => (p.id === "cazoletas" ? l.cat === "cazoletas" : l.productoId === p.id));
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
