"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Download, Plus, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useBar } from "@/context/BarProvider";
import { useAhora } from "@/lib/ganchos";
import { aLas, hora, horarioDe, LOCAL } from "@/lib/local";
import { PENDIENTE } from "@/lib/pendiente";
import { aFecha, choque, entradas, ESTADOS, fechaISO, lunesDe, minutosDe, nocheDe, ocupa, ocupacion, sumarDias, textoFecha } from "@/lib/reservas";
import { nombreSofa, sala as verSala, SALAS, SOFAS, sofa as verSofa, type SalaId } from "@/lib/sofas";
import type { EstadoReserva, Reserva } from "@/lib/tipos";
import { FichaReserva, nueva, type Borrador } from "./FichaReserva";
import { VistaNoche } from "./VistaNoche";
import { VistaLista, VistaMes, VistaSemana } from "./VistasCalendario";

type Vista = "noche" | "semana" | "mes" | "lista";
const VISTAS: { id: Vista; texto: string }[] = [
  { id: "noche", texto: "Noche" },
  { id: "semana", texto: "Semana" },
  { id: "mes", texto: "Mes" },
  { id: "lista", texto: "Lista" },
];
const redondo = "grid size-11 place-items-center rounded-full border border-linea transition-colors hover:border-oro hover:text-oro-claro";
const pastilla = "min-h-11 whitespace-nowrap rounded-full px-4 text-sm font-semibold text-niebla transition-colors hover:text-hueso";
const sinTildes = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function Calendario() {
  const { estado, hacer, listo } = useBar();
  const ahora = useAhora(20_000);
  const hoy = ahora ? nocheDe(ahora) : "";
  const [vista, setVista] = useState<Vista>("noche");
  const [elegida, setElegida] = useState("");
  const [sala, setSala] = useState<SalaId | null>(null);
  const [busca, setBusca] = useState("");
  const [todas, setTodas] = useState(false);
  const [ficha, setFicha] = useState<Borrador | null>(null);
  const [aviso, setAviso] = useState<{ texto: string; deshacer?: () => void } | null>(null);
  const reloj = useRef<ReturnType<typeof setTimeout>>(undefined);
  const fecha = elegida || hoy;

  useEffect(() => () => clearTimeout(reloj.current), []);
  const decir = (texto: string, deshacer?: () => void) => {
    clearTimeout(reloj.current);
    setAviso({ texto, deshacer });
    reloj.current = setTimeout(() => setAviso(null), 7000);
  };

  const reservas = useMemo(() => estado.reservas.filter((r) => !sala || verSofa(r.sofa)?.sala === sala), [estado.reservas, sala]);
  const pendientes = estado.reservas.filter((r) => r.estado === "pendiente" && r.fecha >= hoy).sort((a, b) => a.fecha.localeCompare(b.fecha) || a.inicio - b.inicio);

  if (!listo || !fecha || !ahora) return <div className="min-h-[70svh]" />;

  const q = sinTildes(busca.trim());
  const cifras = q.replace(/\s/g, "");
  const encaja = (r: Reserva) => sinTildes(`${r.nombre} ${r.nota} ${r.botella} ${r.ocasion} ${nombreSofa(r.sofa)}`).includes(q) || (cifras.length > 2 && r.telefono.replace(/\s/g, "").includes(cifras));
  const actual: Vista = q ? "lista" : vista;
  const d = aFecha(fecha);
  const [desde, hasta] =
    actual === "semana" ? [lunesDe(fecha), sumarDias(lunesDe(fecha), 6)]
    : actual === "mes" ? [fechaISO(new Date(d.getFullYear(), d.getMonth(), 1, 12)), fechaISO(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12))]
    : actual === "lista" ? [q || todas ? "0000" : hoy, "9999"]
    : [fecha, fecha];
  const enRango = reservas.filter((r) => r.fecha >= desde && r.fecha <= hasta && (!q || encaja(r)));
  const enLista = enRango.filter((r) => q || todas || ocupa(r));

  const saltar = (n: number) => {
    if (vista === "mes") return setElegida(fechaISO(new Date(d.getFullYear(), d.getMonth() + n, 1, 12)));
    let x = sumarDias(fecha, vista === "semana" ? n * 7 : n);
    // De noche en noche, sin pasar por los días cerrados
    if (vista === "noche") while (!horarioDe(x)) x = sumarDias(x, n);
    setElegida(x);
  };
  const irA = (x: string) => {
    setElegida(x);
    setVista("noche");
    setBusca("");
  };
  const titulo =
    actual === "lista" ? (q ? "Resultados" : todas ? "Todas las reservas" : "Próximas reservas")
    : actual === "mes" ? textoFecha(fecha, { month: "long", year: "numeric" })
    : actual === "semana" ? `${textoFecha(desde, { day: "numeric", month: "short" })} a ${textoFecha(hasta, { day: "numeric", month: "short" })}`
    : textoFecha(fecha);

  const cambiar = (r: Reserva, parche: Partial<Reserva>, texto: string) => {
    if (!hacer.cambiarReserva(r.id, parche)) return decir("Ese hueco ya está ocupado");
    decir(texto, () => {
      const { id, ...antes } = r;
      if (!hacer.cambiarReserva(id, antes)) decir("No se puede deshacer: el hueco ya está ocupado");
    });
  };
  const mover = (r: Reserva, a: EstadoReserva) => {
    const parche: Partial<Reserva> = { estado: a };
    // Si se van antes de hora, el sofá queda libre desde ya
    if (a === "terminada" && nocheDe(ahora) === r.fecha) {
      const van = Math.ceil((minutosDe(ahora, r.fecha) - r.inicio) / 15) * 15;
      parche.duracion = Math.max(30, Math.min(r.duracion, van));
    }
    cambiar(r, parche, `${r.nombre}: ${ESTADOS[a].texto.toLowerCase()}`);
    if (ficha?.id === r.id) setFicha(null);
  };
  const crear = (sofa?: number, inicio?: number, f = fecha) => {
    const libre = sofa ? sofa : (sala ? SOFAS.filter((s) => s.sala === sala) : SOFAS).find((s) => !choque(estado.reservas, { ...nueva(f), sofa: s.n }))?.n;
    setFicha(nueva(f, libre, inicio));
  };
  const crearEnDia = (f: string, n: number) => crear(n, entradas(f).find((t) => t >= 1260 && !choque(estado.reservas, { sofa: n, fecha: f, inicio: t, duracion: 90 })), f);

  const exportar = () => {
    const celda = (v: string | number) => {
      const s = String(v);
      // Un texto que empiece por estos signos se ejecutaría como fórmula en Excel
      return `"${(/^[=+\-@]/.test(s) && !/^\+[\d\s]+$/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
    };
    const filas = [...(actual === "lista" ? enLista : enRango)]
      .sort((a, b) => a.fecha.localeCompare(b.fecha) || a.inicio - b.inicio)
      .map((r) => [r.fecha, hora(r.inicio), hora(r.inicio + r.duracion), nombreSofa(r.sofa), verSala(verSofa(r.sofa)!.sala).nombre, r.nombre, r.personas, r.telefono, r.botella, r.ocasion, r.nota, r.origen, ESTADOS[r.estado].texto]);
    const csv = [["Noche", "Entrada", "Salida", "Sofá", "Sala", "Nombre", "Personas", "Teléfono", "Botella", "Ocasión", "Notas", "Entró por", "Estado"], ...filas].map((f) => f.map(celda).join(";")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }));
    a.download = `reservas-oblivion-${actual === "lista" ? hoy : desde}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  // Resumen de lo que se está viendo
  const cuentan = enRango.filter((r) => r.estado !== "bloqueo" && (ocupa(r) || r.estado === "terminada"));
  const dias = actual === "lista" ? [] : Array.from({ length: Math.round((aFecha(hasta).getTime() - aFecha(desde).getTime()) / 864e5) + 1 }, (_, i) => sumarDias(desde, i)).filter((x) => horarioDe(x));
  const datos = [
    { t: "Reservas", v: String(cuentan.length) },
    { t: "Personas", v: String(cuentan.reduce((s, r) => s + r.personas, 0)) },
    { t: "Por confirmar", v: String(cuentan.filter((r) => r.estado === "pendiente").length) },
    actual === "noche"
      ? { t: "Sofás con reserva", v: String(new Set(cuentan.map((r) => r.sofa)).size) }
      : actual === "lista"
        ? { t: "No vinieron", v: String(enRango.filter((r) => r.estado === "ausente").length) }
        : { t: "Ocupación media", v: !LOCAL.mesasConfirmadas ? PENDIENTE : `${dias.length ? Math.round(dias.reduce((s, x) => s + ocupacion(estado.reservas, x), 0) / dias.length) : 0} %` },
  ];

  return (
    <div className="pt-5">
      <AnimatePresence initial={false}>
        {pendientes.length > 0 && (
          <motion.section initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden" aria-label="Reservas por confirmar">
            <h2 className="text-sm font-bold text-oro-claro">{pendientes.length === 1 ? "Una reserva por confirmar" : `${pendientes.length} reservas por confirmar`}</h2>
            <ul className="mt-3 flex snap-x gap-3 overflow-x-auto pb-5">
              <AnimatePresence initial={false} mode="popLayout">
                {pendientes.map((r) => (
                  <motion.li key={r.id} layout initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.92 }} className="w-[19rem] shrink-0 snap-start rounded-2xl border border-oro/50 bg-oro/[0.07] p-4">
                    <button type="button" onClick={() => setFicha(r)} className="w-full text-left">
                      <span className="flex justify-between gap-3 font-bold"><span className="truncate">{r.nombre}</span><span className="shrink-0 tabular-nums">{r.personas} pers.</span></span>
                      <span className="mt-1 block text-sm text-hueso/80">{nombreSofa(r.sofa)}, {textoFecha(r.fecha, { weekday: "short", day: "numeric", month: "short" })}, {hora(r.inicio)}</span>
                      <span className="mt-0.5 block truncate text-sm text-niebla">{[r.telefono, r.botella, r.nota].filter(Boolean).join(", ")}</span>
                    </button>
                    <span className="mt-3 grid grid-cols-2 gap-2">
                      <button type="button" onClick={() => mover(r, "confirmada")} className="min-h-11 rounded-xl bg-oro text-sm font-bold text-obsidiana transition-colors hover:bg-oro-claro">Confirmar</button>
                      <button type="button" onClick={() => mover(r, "cancelada")} className="min-h-11 rounded-xl border border-linea text-sm font-semibold transition-colors hover:border-brasa hover:text-brasa">Rechazar</button>
                    </span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </motion.section>
        )}
      </AnimatePresence>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        {actual !== "lista" && (
          <div className="flex items-center gap-2">
              <button type="button" onClick={() => saltar(-1)} className={redondo} aria-label="Anterior"><ChevronLeft size={20} /></button>
              <button type="button" onClick={() => saltar(1)} className={redondo} aria-label="Siguiente"><ChevronRight size={20} /></button>
              <button type="button" onClick={() => setElegida(hoy)} disabled={fecha === hoy} className="min-h-11 rounded-full border border-linea px-4 text-sm font-semibold transition-colors hover:border-oro disabled:opacity-40">Hoy</button>
          </div>
        )}
        <h2 className="titular order-first w-full text-[clamp(2rem,7vw,3rem)] first-letter:uppercase lg:order-none lg:w-auto">{titulo}</h2>
        {actual !== "lista" && (
          <input type="date" aria-label="Ir a una fecha" value={fecha} onChange={(e) => e.target.value && setElegida(e.target.value)} className="h-11 rounded-full border border-linea bg-transparent px-4 text-sm font-semibold max-sm:hidden focus:border-oro focus:outline-none" />
        )}
        <button type="button" onClick={() => crear()} className="ml-auto flex min-h-11 items-center gap-2 rounded-full bg-oro px-5 text-sm font-bold text-obsidiana transition-colors hover:bg-oro-claro"><Plus size={18} aria-hidden /> <span>Nueva<span className="max-sm:sr-only"> reserva</span></span></button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div className="flex rounded-full border border-linea p-0.5" role="group" aria-label="Vista">
          {VISTAS.map((v) => <button key={v.id} type="button" aria-pressed={actual === v.id} onClick={() => { setVista(v.id); setBusca(""); }} className={`${pastilla} min-h-10 px-3 aria-pressed:bg-oro aria-pressed:text-obsidiana sm:px-4`}>{v.texto}</button>)}
        </div>
        <label className="relative min-w-48 flex-1 sm:max-w-xs">
          <span className="sr-only">Buscar reservas</span>
          <Search size={16} className="pointer-events-none absolute left-4 top-3.5 text-niebla" aria-hidden />
          <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Nombre, teléfono o sofá" className="h-11 w-full rounded-full border border-linea bg-transparent pl-10 pr-4 text-sm placeholder:text-niebla focus:border-oro focus:outline-none" />
        </label>
        <div className="sin-barra flex max-w-full overflow-x-auto" role="group" aria-label="Sala">
          {[{ id: null, nombre: "Todas las zonas" }, ...SALAS].map((s) => <button key={s.nombre} type="button" aria-pressed={sala === s.id} onClick={() => setSala(s.id)} className={`${pastilla} aria-pressed:bg-white/10 aria-pressed:text-hueso`}>{s.nombre}</button>)}
        </div>
        {actual === "lista" && !q && (
          <label className="flex min-h-11 items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={todas} onChange={(e) => setTodas(e.target.checked)} className="size-5 accent-oro" />Ver pasadas y canceladas</label>
        )}
        <button type="button" onClick={exportar} disabled={!enRango.length} className="flex min-h-11 items-center gap-2 rounded-full border border-linea px-4 text-sm font-semibold transition-colors hover:border-oro disabled:opacity-40 lg:ml-auto"><Download size={16} aria-hidden /> Excel</button>
      </div>

      <dl className="my-5 grid grid-cols-2 gap-y-4 border-y border-linea py-4 sm:grid-cols-4">
        {datos.map((x) => (
          <div key={x.t} className="sm:border-l sm:border-linea sm:pl-5 sm:first:border-l-0 sm:first:pl-0">
            <dt className="text-sm text-niebla">{x.t}</dt>
            <dd className={x.v === PENDIENTE ? "mt-2 text-sm font-semibold text-oro-claro" : "titular mt-1 text-3xl tabular-nums"}>{x.v}</dd>
          </div>
        ))}
      </dl>

      {actual === "noche" && horarioDe(fecha) && (
        <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-niebla">
          {(["pendiente", "confirmada", "sentada", "terminada", "bloqueo"] as const).map((e) => <span key={e} className="flex items-center gap-2"><span className={`h-4 w-6 rounded border ${ESTADOS[e].bloque}`} aria-hidden />{ESTADOS[e].texto}</span>)}
          <span className="basis-full lg:ml-auto lg:basis-auto">Toca un hueco para apuntar una reserva. Arrastra una para cambiarla de sofá o de hora; en tablet, mantén pulsado.</span>
        </div>
      )}

      <motion.div key={actual} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
        {actual === "noche" && (
          <VistaNoche fecha={fecha} reservas={reservas} sala={sala} ahora={ahora} abrir={setFicha} crear={(s, t) => crear(s, t)} mover={(r, h) => cambiar(r, h, `${r.estado === "bloqueo" ? "Bloqueo" : r.nombre}: ${nombreSofa(h.sofa)}, de ${hora(h.inicio)} a ${hora(h.inicio + h.duracion)}`)} />
        )}
        {actual === "semana" && <VistaSemana fecha={fecha} hoy={hoy} reservas={reservas} sala={sala} abrir={setFicha} crear={crearEnDia} irA={irA} />}
        {actual === "mes" && <VistaMes fecha={fecha} hoy={hoy} reservas={reservas} irA={irA} />}
        {actual === "lista" && <VistaLista hoy={hoy} reservas={enLista} vacio={q ? `Nada que coincida con «${busca.trim()}».` : "Todavía no hay reservas. Entrarán aquí en cuanto alguien elija su sofá en la web, o apúntalas tú con «Nueva reserva»."} abrir={setFicha} mover={mover} irA={irA} />}
      </motion.div>

      {ficha && (
        <FichaReserva
          key={ficha.id ?? "nueva"}
          inicial={ficha}
          noche={hoy}
          cerrar={() => setFicha(null)}
          mover={mover}
          guardada={(texto, f) => {
            setFicha(null);
            if (actual === "noche") setElegida(f);
            decir(texto);
          }}
          borrar={(r) => {
            hacer.borrarReserva(r.id);
            setFicha(null);
            decir(r.estado === "bloqueo" ? "Bloqueo quitado" : `Reserva de ${r.nombre} borrada`, () => hacer.restaurarReserva(r));
          }}
        />
      )}

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
        <AnimatePresence>
          {aviso && !ficha && (
            <motion.p key={aviso.texto} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }} className="pointer-events-auto flex min-h-12 items-center gap-4 rounded-2xl bg-hueso py-1 pl-5 pr-2 text-sm font-semibold text-obsidiana shadow-2xl">
              <span className="py-2 pr-3">{aviso.texto}</span>
              {aviso.deshacer && <button type="button" onClick={() => { aviso.deshacer!(); setAviso(null); }} className="min-h-10 rounded-xl bg-obsidiana px-4 font-bold text-hueso">Deshacer</button>}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
