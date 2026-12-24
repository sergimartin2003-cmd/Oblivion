"use client";
import { MessageCircle, Phone, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Hoja } from "@/components/ui/Hoja";
import { Contador } from "@/components/ui/Opciones";
import { useBar } from "@/context/BarProvider";
import { CARTA } from "@/lib/carta";
import { aLas, DURACION_RESERVA, hora, horarioDe, LOCAL } from "@/lib/local";
import { choque, duracionEn, entradas, ESTADOS, ocupa, textoFecha, whatsapp } from "@/lib/reservas";
import { nombreSofa, SALAS, SOFAS, sofa as verSofa } from "@/lib/sofas";
import type { EstadoReserva, Reserva } from "@/lib/tipos";

/** Reserva en edición. Sin id, todavía no está guardada */
export type Borrador = Omit<Reserva, "id" | "creado"> & { id?: string };

export const nueva = (fecha: string, sofa?: number, inicio?: number): Borrador => {
  const h = horarioDe(fecha);
  const t = inicio ?? Math.max(h?.abre ?? 1080, 1260);
  return { sofa: sofa ?? 1, fecha, inicio: t, duracion: duracionEn(fecha, t), personas: 4, nombre: "", telefono: "", botella: "", ocasion: "", nota: "", origen: "teléfono", estado: "confirmada" };
};

/** Lo que se puede hacer con una reserva según cómo esté. La primera es la acción principal */
const PASOS: Record<EstadoReserva, { a: EstadoReserva; texto: string }[]> = {
  pendiente: [{ a: "confirmada", texto: "Confirmar" }, { a: "cancelada", texto: "Rechazar" }],
  confirmada: [{ a: "sentada", texto: "Han llegado" }, { a: "ausente", texto: "No han venido" }, { a: "cancelada", texto: "Cancelar" }],
  sentada: [{ a: "terminada", texto: "Se han ido" }],
  terminada: [{ a: "sentada", texto: "Siguen aquí" }],
  ausente: [{ a: "confirmada", texto: "Recuperar" }],
  cancelada: [{ a: "confirmada", texto: "Recuperar" }],
  bloqueo: [],
};

/** Que han llegado o que no han venido solo se sabe cuando llega su noche */
export const pasosDe = (r: Reserva, noche: string) => PASOS[r.estado].filter((p) => r.fecha <= noche || (p.a !== "sentada" && p.a !== "ausente"));

const OCASIONES = ["Cumpleaños", "Despedida", "Empresa", "Aniversario"];
const DURACIONES = [60, 90, 120, 150, 180, 240, 300];
const textoDuracion = (m: number) => `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`;
const campo = "mt-1.5 h-12 w-full rounded-xl border border-linea bg-obsidiana px-3 text-base font-normal text-hueso placeholder:text-niebla/70 focus:border-oro focus:outline-none";
const rotulo = "block text-sm font-semibold";

export function FichaReserva({ inicial, noche, cerrar, mover, guardada, borrar }: {
  inicial: Borrador;
  /** La noche en curso */
  noche: string;
  cerrar: () => void;
  mover: (r: Reserva, a: EstadoReserva) => void;
  guardada: (texto: string, fecha: string) => void;
  borrar: (r: Reserva) => void;
}) {
  const { estado, hacer } = useBar();
  const [b, setB] = useState(inicial);
  const [error, setError] = useState("");
  const viva = estado.reservas.find((r) => r.id === b.id);
  const bloqueo = b.estado === "bloqueo";
  const poner = (p: Partial<Borrador>) => {
    setError("");
    setB((x) => ({ ...x, ...p }));
  };

  const h = horarioDe(b.fecha);
  const horas = entradas(b.fecha);
  if (h && !horas.includes(b.inicio)) horas.push(b.inicio);
  horas.sort((x, y) => x - y);
  const duraciones = h ? [...new Set([...DURACIONES.filter((d) => b.inicio + d <= h.cierra), b.duracion, h.cierra - b.inicio])].filter((d) => d > 0).sort((x, y) => x - y) : [b.duracion];
  const tapa = ocupa(b as Reserva) ? choque(estado.reservas, b, b.id) : undefined;
  const plazas = verSofa(b.sofa)?.plazas ?? 99;
  const libres = SOFAS.filter((s) => (s.plazas ?? 99) >= b.personas && !choque(estado.reservas, { ...b, sofa: s.n }, b.id)).sort((x, y) => (x.plazas ?? 0) - (y.plazas ?? 0) || x.n - y.n);
  const cambiado = !viva || (Object.keys(inicial) as (keyof Borrador)[]).some((k) => k !== "estado" && b[k] !== viva[k as keyof Reserva]);

  const guardar = (e: FormEvent) => {
    e.preventDefault();
    const { id, ...datos } = b;
    if (!bloqueo && datos.nombre.trim().length < 2) return setError("Pon a nombre de quién va.");
    // El estado se cambia con sus botones, no al guardar: así no se pisa lo que haya hecho otra pestaña
    const { estado: _, ...sinEstado } = datos;
    const ok = id ? hacer.cambiarReserva(id, sinEstado) : hacer.reservar(datos);
    if (!ok) return setError("Ese hueco está ocupado. Cambia de sofá o de hora.");
    guardada(id ? "Cambios guardados" : bloqueo ? `${nombreSofa(b.sofa)} bloqueado` : `${b.nombre.trim()}, ${nombreSofa(b.sofa)} ${aLas(b.inicio)}`, b.fecha);
  };

  const mensaje = `Hola, ${b.nombre}. Tu reserva en ${LOCAL.nombre} ${b.estado === "cancelada" ? "queda cancelada" : "está confirmada"}: ${nombreSofa(b.sofa)}, ${textoFecha(b.fecha)} ${aLas(b.inicio)}, ${b.personas} ${b.personas === 1 ? "persona" : "personas"}. ${LOCAL.direccion}, ${LOCAL.poblacion}.`;
  const enlace = "flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-linea text-sm font-semibold transition-colors hover:border-oro hover:text-oro-claro";

  return (
    <Hoja
      abierta
      forma="lado"
      cerrar={cerrar}
      titulo={viva ? (bloqueo ? "Sofá bloqueado" : b.nombre || "Reserva") : bloqueo ? "Bloquear sofá" : "Nueva reserva"}
      pie={
        <div className="flex gap-2">
          {viva && (
            <button type="button" onClick={() => borrar(viva)} aria-label={bloqueo ? "Quitar bloqueo" : "Borrar reserva"} className="grid size-12 shrink-0 place-items-center rounded-xl border border-linea text-niebla transition-colors hover:border-brasa hover:text-brasa">
              <Trash2 size={18} aria-hidden />
            </button>
          )}
          <button type="submit" form="ficha" disabled={!h || !!tapa || !cambiado} className="min-h-12 flex-1 rounded-xl bg-oro font-bold text-obsidiana transition-colors hover:bg-oro-claro disabled:bg-ceniza disabled:text-niebla">
            {!h ? "Ese día está cerrado" : tapa ? "Hueco ocupado" : !viva ? (bloqueo ? "Bloquear" : "Guardar reserva") : cambiado ? "Guardar cambios" : "Sin cambios"}
          </button>
        </div>
      }
    >
      <form id="ficha" onSubmit={guardar} className="space-y-5">
        {!viva && (
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Tipo">
            {([["confirmada", "Reserva"], ["bloqueo", "Bloquear sofá"]] as const).map(([e, t]) => (
              <button key={e} type="button" aria-pressed={b.estado === e} onClick={() => poner({ estado: e })} className="min-h-11 rounded-xl border border-linea text-sm font-semibold text-niebla transition-colors aria-pressed:border-oro aria-pressed:bg-oro/15 aria-pressed:text-hueso">{t}</button>
            ))}
          </div>
        )}

        {viva && !bloqueo && (
          <div className="rounded-2xl bg-obsidiana p-4">
            <p className="flex items-center justify-between text-sm">
              <span className={`font-bold ${ESTADOS[viva.estado].color}`}>{ESTADOS[viva.estado].texto}</span>
              <span className="text-niebla">{viva.origen === "web" ? "Desde la web" : viva.origen === "teléfono" ? "Por teléfono" : "En el bar"}</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {pasosDe(viva, noche).map((p) => (
                <button key={p.a} type="button" onClick={() => mover(viva, p.a)} className={`min-h-11 flex-auto rounded-xl px-3 text-sm font-bold transition-colors ${p.a === "ausente" || p.a === "cancelada" ? "border border-linea hover:border-brasa hover:text-brasa" : "bg-hueso text-obsidiana hover:bg-oro-claro"}`}>{p.texto}</button>
              ))}
            </div>
            {viva.telefono && (
              <div className="mt-2 flex gap-2">
                <a className={enlace} href={`tel:${viva.telefono.replace(/\s/g, "")}`}><Phone size={16} aria-hidden /> Llamar</a>
                <a className={enlace} href={whatsapp(viva.telefono, mensaje)} target="_blank" rel="noreferrer"><MessageCircle size={16} aria-hidden /> WhatsApp</a>
              </div>
            )}
          </div>
        )}

        {!bloqueo && (
          <>
            <label className={rotulo}>Nombre<input value={b.nombre} onChange={(e) => poner({ nombre: e.target.value })} className={campo} autoComplete="off" /></label>
            <label className={rotulo}>Teléfono<input type="tel" value={b.telefono} onChange={(e) => poner({ telefono: e.target.value })} className={campo} autoComplete="off" /></label>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">Personas</span>
              <Contador valor={b.personas} cambiar={(n) => poner({ personas: n })} max={30} etiqueta="Personas" />
            </div>
          </>
        )}

        <div className="grid grid-cols-2 gap-3">
          <label className={rotulo}>
            Noche
            <input type="date" required value={b.fecha} onChange={(e) => e.target.value && poner({ fecha: e.target.value, duracion: duracionEn(e.target.value, b.inicio, b.duracion) })} className={campo} />
          </label>
          <label className={rotulo}>
            Entrada
            <select value={b.inicio} disabled={!h} onChange={(e) => { const t = Number(e.target.value); poner({ inicio: t, duracion: duracionEn(b.fecha, t, Math.max(b.duracion, DURACION_RESERVA)) }); }} className={campo}>
              {horas.map((t) => <option key={t} value={t}>{hora(t)}</option>)}
            </select>
          </label>
          <label className={rotulo}>
            Duración
            <select value={b.duracion} disabled={!h} onChange={(e) => poner({ duracion: Number(e.target.value) })} className={campo}>
              {duraciones.map((d) => <option key={d} value={d}>{h && b.inicio + d === h.cierra ? "Hasta el cierre" : `${textoDuracion(d)}, hasta ${hora(b.inicio + d)}`}</option>)}
            </select>
          </label>
          <label className={rotulo}>
            Sofá
            <select value={b.sofa} onChange={(e) => poner({ sofa: Number(e.target.value) })} className={campo}>
              {SALAS.map((s) => (
                <optgroup key={s.id} label={s.nombre}>
                  {SOFAS.filter((x) => x.sala === s.id).map((x) => <option key={x.n} value={x.n}>{nombreSofa(x.n)}{x.plazas !== null && `, ${x.plazas} plazas`}</option>)}
                </optgroup>
              ))}
            </select>
          </label>
        </div>

        <div aria-live="polite" className="text-sm">
          {error && <p className="mb-2 font-semibold text-brasa">{error}</p>}
          {!h && <p className="text-brasa">Los lunes cerramos. Elige otra noche.</p>}
          {tapa && (
            <p className="text-brasa">
              {nombreSofa(b.sofa)} está {tapa.estado === "bloqueo" ? "bloqueado" : `reservado para ${tapa.nombre}`} de {hora(tapa.inicio)} a {hora(tapa.inicio + tapa.duracion)}.
            </p>
          )}
          {!tapa && !bloqueo && plazas < b.personas && <p className="text-oro-claro">Sois {b.personas} y ese sofá es de {plazas}. Se puede guardar, pero irán justos.</p>}
          {h && (tapa || plazas < b.personas) && libres.length > 0 && (
            <div className="mt-3">
              <p className="text-niebla">Libres a esa hora:</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {libres.slice(0, 6).map((s) => <button key={s.n} type="button" onClick={() => poner({ sofa: s.n })} className="min-h-11 rounded-xl border border-oro/50 px-3 font-semibold text-oro-claro transition-colors hover:bg-oro hover:text-obsidiana">{nombreSofa(s.n)}{s.plazas !== null && `, ${s.plazas} pl.`}</button>)}
              </div>
            </div>
          )}
        </div>

        {!bloqueo && (
          <>
            <label className={rotulo}>
              Botella en la mesa
              <select value={b.botella} onChange={(e) => poner({ botella: e.target.value })} className={campo}>
                <option value="">Por decidir</option>
                {[...new Set(CARTA.filter((p) => p.cat === "botellas").map((p) => p.nombre))].map((n) => <option key={n}>{n}</option>)}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className={rotulo}>
                Ocasión
                <select value={b.ocasion} onChange={(e) => poner({ ocasion: e.target.value })} className={campo}>
                  <option value="">Ninguna</option>
                  {OCASIONES.map((o) => <option key={o}>{o}</option>)}
                </select>
              </label>
              <label className={rotulo}>
                Cómo ha entrado
                <select value={b.origen} onChange={(e) => poner({ origen: e.target.value as Reserva["origen"] })} className={campo}>
                  <option value="teléfono">Por teléfono</option>
                  <option value="en el bar">En el bar</option>
                  <option value="web">Desde la web</option>
                </select>
              </label>
            </div>
          </>
        )}
        <label className={rotulo}>
          {bloqueo ? "Motivo" : "Notas"}
          <textarea value={b.nota} rows={2} maxLength={240} onChange={(e) => poner({ nota: e.target.value })} className={`${campo} h-auto resize-none py-3`} placeholder={bloqueo ? "Fiesta privada, sofá roto…" : "Lo que tenga que saber el equipo"} />
        </label>
      </form>
    </Hoja>
  );
}
