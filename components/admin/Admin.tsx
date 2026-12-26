"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, LogOut, Pencil, Plus, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useMenu } from "@/context/MenuProvider";
import { conMarca, GRUPOS, MES } from "@/lib/carta";
import { agrupar, buscar, type Cambio } from "@/lib/menu";
import type { Menu, Producto, Sabor, Tabaco } from "@/lib/tipos";
import { llamar } from "./api";
import { Ficha, type Abierta } from "./Ficha";
import { ShishaDelMes } from "./ShishaDelMes";

const SECCIONES = [
  { id: "sabores", nombre: "Sabores" },
  { id: "mes", nombre: "Shisha del mes" },
  { id: "bebidas", nombre: "Bebidas" },
  { id: "comida", nombre: "Comida" },
  { id: "shishas", nombre: "Cachimbas" },
] as const;
type Seccion = (typeof SECCIONES)[number]["id"];

const plano = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export type Mandar = (c: Cambio, hecho?: { texto: string; deshacer?: Cambio }) => Promise<boolean>;

export function Admin() {
  const { menu, publicar, recargar, adelantar } = useMenu();
  const router = useRouter();
  const [seccion, setSeccion] = useState<Seccion>("sabores");
  const [busca, setBusca] = useState("");
  const [ficha, setFicha] = useState<Abierta | null>(null);
  const [guardando, setGuardando] = useState(0);
  const [aviso, setAviso] = useState<{ texto: string; mal?: boolean; deshacer?: Cambio } | null>(null);
  const cola = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), aviso.deshacer || aviso.mal ? 8000 : 2600);
    return () => clearTimeout(t);
  }, [aviso]);

  /** Lo enseña ya y lo guarda. De uno en uno, para que lleguen en orden */
  const mandar = useCallback<Mandar>(
    (c, hecho) => {
      if (c.tipo === "editar") adelantar((m) => parchear(m, c.id, c.datos));
      setGuardando((n) => n + 1);
      const turno = cola.current.then(async () => {
        try {
          publicar(await llamar<Menu>("carta", c));
          setAviso({ texto: hecho?.texto ?? "Guardado. Ya se ve en la web.", deshacer: hecho?.deshacer });
          return true;
        } catch (e) {
          setAviso({ texto: (e as Error).message, mal: true });
          await recargar();
          if ((e as Error).message.includes("sesión")) router.refresh();
          return false;
        } finally {
          setGuardando((n) => n - 1);
        }
      });
      cola.current = turno;
      return turno;
    },
    [adelantar, publicar, recargar, router],
  );

  const poner = (x: Producto | Sabor, agotado: boolean) => {
    const nombre = "tabaco" in x && "marca" in x ? conMarca(x) : x.nombre;
    mandar({ tipo: "editar", id: x.id, datos: { agotado } }, { texto: agotado ? `${nombre}: agotado. Ya no se puede pedir.` : `${nombre}: disponible otra vez.` });
  };
  const mes = buscar(menu, MES)!;
  const precio = (p: Producto, n: number | null) => mandar({ tipo: "editar", id: p.id, datos: { precio: n } });
  const filas = (cat: Producto["cat"], grupo?: string) => menu.productos.filter((p) => p.cat === cat && (!grupo || p.grupo === grupo) && plano(p.nombre).includes(plano(busca.trim()))).map((p) => <FilaProducto key={p.id} p={p} poner={poner} precio={precio} abrir={() => setFicha({ es: "producto", x: p })} />);

  return (
    <div className="mx-auto min-h-[100svh] max-w-3xl px-4 pb-32 sm:px-6">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-5">
        <h1 className="titular text-3xl">La carta</h1>
        <p className="text-sm text-niebla" role="status">{guardando ? "Guardando…" : "Todo guardado"}</p>
        <div className="ml-auto flex gap-1">
          <a href="/#carta" target="_blank" className="flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-oro-claro hover:bg-white/5"><ExternalLink size={16} aria-hidden />Ver la web</a>
          <button type="button" onClick={() => llamar("salir").finally(() => router.refresh())} className="flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-niebla hover:bg-white/5 hover:text-hueso"><LogOut size={16} aria-hidden />Salir</button>
        </div>
      </header>

      <div className="sticky top-0 z-20 -mx-4 bg-obsidiana/92 px-4 py-3 backdrop-blur-lg sm:-mx-6 sm:px-6">
        <div role="tablist" aria-label="Partes de la carta" className="sin-barra flex gap-1 overflow-x-auto">
          {SECCIONES.map((s) => (
            <button key={s.id} type="button" role="tab" aria-selected={seccion === s.id} onClick={() => { setSeccion(s.id); setBusca(""); scrollTo({ top: 0 }); }} className="min-h-11 shrink-0 rounded-full border border-linea px-4 text-sm font-semibold text-hueso/80 transition-colors hover:text-hueso aria-selected:border-oro aria-selected:bg-oro aria-selected:text-obsidiana">
              {s.nombre}
            </button>
          ))}
        </div>
      </div>

      <div role="tabpanel" className="pt-3">
        {seccion === "sabores" && <Sabores menu={menu} poner={poner} abrir={setFicha} />}
        {seccion === "mes" && <ShishaDelMes key={`${mes.nombre}|${mes.desc}|${mes.precio}`} p={mes} mandar={mandar} />}
        {(seccion === "bebidas" || seccion === "comida") && (
          <>
            <div className="flex flex-wrap gap-2">
              {seccion === "bebidas" && <Buscador valor={busca} cambiar={setBusca} que="una bebida" />}
              <Anadir onClick={() => setFicha({ es: "producto", cat: seccion })}>{seccion === "bebidas" ? "Añadir bebida" : "Añadir comida"}</Anadir>
            </div>
            {seccion === "comida" && <ul className="mt-2">{filas("comida")}</ul>}
            {seccion === "bebidas" &&
              GRUPOS.map((g) => ({ g, suyas: filas("bebidas", g) }))
                .filter((x) => x.suyas.length)
                .map(({ g, suyas }) => (
                  <section key={g} aria-label={g} className="mt-6">
                    <h2 className="text-sm font-bold text-oro-claro">{g}</h2>
                    <ul className="mt-1">{suyas}</ul>
                  </section>
                ))}
            {!menu.productos.some((p) => p.cat === seccion) && <p className="py-8 text-niebla">No hay nada. Añade lo primero con el botón de arriba.</p>}
          </>
        )}
        {seccion === "shishas" && (
          <>
            <p className="text-sm text-niebla">El precio de cada cachimba vale también para la ruleta.</p>
            <ul className="mt-2">{filas("shishas")}</ul>
            <h2 className="mt-8 text-sm font-bold text-oro-claro">Cambio de cazoleta</h2>
            <ul className="mt-1">{filas("cazoletas")}</ul>
          </>
        )}
      </div>

      {ficha && <Ficha abierta={ficha} cerrar={() => setFicha(null)} mandar={mandar} />}

      <AnimatePresence>
        {aviso && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} role={aviso.mal ? "alert" : "status"} className={`cristal fixed inset-x-4 bottom-5 z-[60] mx-auto flex max-w-md items-center gap-3 rounded-2xl px-5 py-3.5 text-sm font-semibold ${aviso.mal ? "text-brasa" : ""}`}>
            <span className="flex-1">{aviso.texto}</span>
            {aviso.deshacer && <button type="button" onClick={() => mandar(aviso.deshacer!, { texto: "Vuelve a estar en la carta." })} className="min-h-9 shrink-0 text-oro-claro underline underline-offset-4">Deshacer</button>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function parchear(m: Menu, id: string, datos: Record<string, unknown>): Menu {
  const p = <T extends { id: string }>(l: T[]) => l.map((x) => (x.id === id ? { ...x, ...datos } : x));
  return { ...m, productos: p(m.productos), sabores: p(m.sabores) };
}

function Sabores({ menu, poner, abrir }: { menu: Menu; poner: (s: Sabor, agotado: boolean) => void; abrir: (f: Abierta) => void }) {
  const [tabaco, setTabaco] = useState<Tabaco>("rubio");
  const [busca, setBusca] = useState("");
  const q = plano(busca.trim());
  const suyos = (t: Tabaco) => menu.sabores.filter((s) => s.tabaco === t);
  const grupos = agrupar(suyos(tabaco).filter((s) => plano(conMarca(s)).includes(q)));
  return (
    <>
      <div role="group" aria-label="Tipo de tabaco" className="grid grid-cols-2 gap-1 rounded-2xl border border-linea p-1">
        {(["rubio", "negro"] as const).map((t) => (
          <button key={t} type="button" aria-pressed={tabaco === t} onClick={() => setTabaco(t)} className="min-h-12 rounded-xl text-sm font-bold text-hueso/80 transition-colors aria-pressed:bg-ceniza aria-pressed:text-oro-claro">
            {t === "rubio" ? "Rubio" : "Negro"}
            <span className="block text-xs font-medium tabular-nums text-niebla">{suyos(t).filter((s) => !s.agotado).length} de {suyos(t).length} disponibles</span>
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Buscador valor={busca} cambiar={setBusca} que="un sabor o una marca" />
        <Anadir onClick={() => abrir({ es: "sabor", tabaco })}>Añadir sabor</Anadir>
      </div>
      {grupos.map((g) => (
        <section key={g.titulo} className="mt-6">
          <h2 className="text-sm font-bold text-oro-claro">{g.titulo}</h2>
          <ul className="mt-1">
            {g.sabores.map((s) => (
              <li key={s.id} className="flex min-h-14 items-center gap-3 border-b border-linea py-1.5">
                <Interruptor nombre={conMarca(s)} on={!s.agotado} cambiar={(on) => poner(s, !on)} />
                <span className={`min-w-0 flex-1 font-semibold ${s.agotado ? "text-niebla" : ""}`}>{s.nombre}{s.agotado && <Agotado />}</span>
                <Editar nombre={conMarca(s)} onClick={() => abrir({ es: "sabor", x: s })} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!grupos.length && <p className="py-8 text-niebla">{q ? "Ninguno se llama así." : "No hay ninguno. Añade el primero."}</p>}
    </>
  );
}

const Buscador = ({ valor, cambiar, que }: { valor: string; cambiar: (v: string) => void; que: string }) => (
  <label className="relative min-w-52 flex-1">
    <span className="sr-only">Buscar {que}</span>
    <Search size={18} aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-niebla" />
    <input type="search" value={valor} onChange={(e) => cambiar(e.target.value)} placeholder={`Busca ${que}`} className="h-12 w-full rounded-2xl border border-linea bg-obsidiana pl-11 pr-4 text-base placeholder:text-niebla/70 focus:border-oro focus:outline-none" />
  </label>
);

function FilaProducto({ p, poner, precio, abrir }: { p: Producto; poner: (p: Producto, agotado: boolean) => void; precio: (p: Producto, n: number | null) => void; abrir: () => void }) {
  return (
    <li className="flex min-h-16 items-center gap-3 border-b border-linea py-2">
      <Interruptor nombre={p.nombre} on={!p.agotado} cambiar={(on) => poner(p, !on)} />
      <span className={`min-w-0 flex-1 font-semibold leading-snug ${p.agotado ? "text-niebla" : ""}`}>{p.nombre}{p.agotado && <Agotado />}</span>
      <Precio valor={p.precio} nombre={p.nombre} guardar={(n) => precio(p, n)} />
      <Editar nombre={p.nombre} onClick={abrir} />
    </li>
  );
}

const Agotado = () => <span className="block text-xs font-medium text-brasa">Agotado</span>;

export function Interruptor({ nombre, on, cambiar }: { nombre: string; on: boolean; cambiar: (on: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={`${nombre}, disponible`} onClick={() => cambiar(!on)} className="group grid h-11 w-14 shrink-0 place-items-center">
      <span className="flex h-7 w-12 items-center rounded-full bg-ceniza p-1 transition-colors group-aria-checked:bg-oro">
        <span className="size-5 rounded-full bg-niebla transition-transform group-aria-checked:translate-x-5 group-aria-checked:bg-obsidiana" />
      </span>
    </button>
  );
}

const enTexto = (n: number | null) => (n === null ? "" : n.toFixed(2).replace(".", ","));
/** undefined = no es un precio */
export const leerPrecio = (t: string): number | null | undefined => {
  const l = t.replace("€", "").replace(",", ".").trim();
  if (!l) return null;
  return /^\d{1,3}(\.\d{1,2})?$/.test(l) ? Number(l) : undefined;
};

/** Se guarda al salir del campo o con Intro */
function Precio({ valor, nombre, guardar }: { valor: number | null; nombre: string; guardar: (n: number | null) => void }) {
  const [texto, setTexto] = useState(enTexto(valor));
  const [visto, setVisto] = useState(valor);
  if (valor !== visto) {
    setVisto(valor);
    setTexto(enTexto(valor));
  }
  const n = leerPrecio(texto);
  return (
    <label className="relative shrink-0">
      <span className="sr-only">Precio de {nombre}</span>
      <input
        inputMode="decimal"
        value={texto}
        placeholder="Sin precio"
        aria-invalid={n === undefined}
        onChange={(e) => setTexto(e.target.value)}
        onFocus={(e) => e.target.select()}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") setTexto(enTexto(valor));
        }}
        onBlur={() => {
          if (n === undefined) return setTexto(enTexto(valor));
          setTexto(enTexto(n));
          if (n !== valor) guardar(n);
        }}
        className="h-11 w-24 rounded-xl border border-linea bg-obsidiana pl-3 pr-7 text-right text-base font-semibold tabular-nums placeholder:text-xs placeholder:font-medium placeholder:text-oro-claro focus:border-oro focus:outline-none aria-invalid:border-brasa"
      />
      <span aria-hidden className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-niebla">€</span>
    </label>
  );
}

const Editar = ({ nombre, onClick }: { nombre: string; onClick: () => void }) => (
  <button type="button" onClick={onClick} aria-label={`Editar ${nombre}`} className="grid size-11 shrink-0 place-items-center rounded-full text-niebla transition-colors hover:bg-white/5 hover:text-hueso"><Pencil size={17} aria-hidden /></button>
);

const Anadir = ({ onClick, children }: { onClick: () => void; children: string }) => (
  <button type="button" onClick={onClick} className="flex min-h-12 items-center gap-2 rounded-full bg-oro px-5 text-sm font-bold text-obsidiana transition-colors hover:bg-oro-claro"><Plus size={17} strokeWidth={2.6} aria-hidden />{children}</button>
);
