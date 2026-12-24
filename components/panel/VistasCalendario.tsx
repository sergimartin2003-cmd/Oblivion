"use client";
import { Cake, Globe, MessageSquareText, Phone, Wine } from "lucide-react";
import { hora, horarioDe } from "@/lib/local";
import { aFecha, ESTADOS, fechaISO, lunesDe, ocupa, ocupacion, sumarDias, textoFecha } from "@/lib/reservas";
import { nombreSofa, textoPlazas, sala as verSala, SALAS, SOFAS, sofa as verSofa, type SalaId } from "@/lib/sofas";
import type { EstadoReserva, Reserva } from "@/lib/tipos";
import { pasosDe } from "./FichaReserva";

const porHora = (a: Reserva, b: Reserva) => a.fecha.localeCompare(b.fecha) || a.inicio - b.inicio || a.sofa - b.sofa;
const gente = (l: Reserva[]) => l.reduce((s, r) => s + (r.estado === "bloqueo" ? 0 : r.personas), 0);
const citas = (l: Reserva[]) => l.filter((r) => r.estado !== "bloqueo");

/** Sofás en vertical y los siete días en horizontal */
export function VistaSemana({ fecha, hoy, reservas, sala, abrir, crear, irA }: {
  fecha: string;
  hoy: string;
  reservas: Reserva[];
  sala: SalaId | null;
  abrir: (r: Reserva) => void;
  crear: (fecha: string, sofa: number) => void;
  irA: (fecha: string) => void;
}) {
  const lunes = lunesDe(fecha);
  const dias = Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i));
  const vivas = reservas.filter((r) => ocupa(r) || r.estado === "terminada").sort(porHora);
  return (
    <div className="max-h-[80svh] overflow-auto overscroll-x-contain rounded-3xl bg-carbon/70">
      <table className="w-full min-w-[66rem] table-fixed border-separate border-spacing-0 text-left">
        <thead>
          <tr>
            <th className="sticky left-0 top-0 z-30 w-[6.75rem] border-b border-r border-linea bg-carbon"><span className="sr-only">Sofá</span></th>
            {dias.map((d) => {
              const n = citas(vivas.filter((r) => r.fecha === d)).length;
              return (
                <th key={d} className="sticky top-0 z-20 border-b border-linea bg-carbon p-1 font-normal">
                  <button type="button" onClick={() => irA(d)} className={`w-full rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/5 ${d === hoy ? "text-led" : ""}`}>
                    <span className="block text-sm font-bold first-letter:uppercase">{textoFecha(d, { weekday: "short", day: "numeric" })}</span>
                    <span className="text-xs text-niebla">{!horarioDe(d) ? "Cerrado" : n ? `${n} ${n === 1 ? "reserva" : "reservas"}` : "Libre"}</span>
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        {SALAS.filter((s) => !sala || s.id === sala).map((g) => (
          <tbody key={g.id}>
            <tr><th colSpan={8} className="px-3 pb-1 pt-3 text-xs font-bold text-oro"><span className="sticky left-3">{g.nombre}</span></th></tr>
            {SOFAS.filter((s) => s.sala === g.id).map((s) => (
              <tr key={s.n}>
                <th className="sticky left-0 z-10 border-r border-t border-linea bg-carbon px-3 py-2 align-top leading-tight">
                  <span className="block text-sm font-bold">{nombreSofa(s.n)}</span>
                  <span className="block text-[11px] font-normal leading-[1.15] text-niebla">{textoPlazas(s)}</span>
                </th>
                {dias.map((d) => {
                  const suyas = vivas.filter((r) => r.fecha === d && r.sofa === s.n);
                  if (!horarioDe(d)) return <td key={d} className="border-t border-linea bg-obsidiana/60" />;
                  return (
                    <td key={d} className={`border-l border-t border-linea p-1 align-top ${d === hoy ? "bg-led/[0.04]" : ""}`}>
                      <div className="flex h-full flex-col gap-1">
                        {suyas.map((r) => (
                          <button key={r.id} type="button" onClick={() => abrir(r)} className={`w-full truncate rounded-lg border px-2 py-1.5 text-left text-xs font-semibold ${ESTADOS[r.estado].bloque}`}>
                            <span className="tabular-nums">{hora(r.inicio)}</span> {r.estado === "bloqueo" ? r.nota || "Bloqueado" : `${r.nombre}, ${r.personas}`}
                          </button>
                        ))}
                        <button type="button" aria-label={`Nueva reserva, ${nombreSofa(s.n)}, ${textoFecha(d)}`} onClick={() => crear(d, s.n)} className="min-h-8 w-full flex-1 rounded-lg text-sm text-transparent transition-colors hover:bg-oro/10 hover:text-oro-claro focus-visible:text-oro-claro">+</button>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}

export function VistaMes({ fecha, hoy, reservas, irA }: { fecha: string; hoy: string; reservas: Reserva[]; irA: (fecha: string) => void }) {
  const d = aFecha(fecha);
  const primero = fechaISO(new Date(d.getFullYear(), d.getMonth(), 1, 12));
  const ultimo = fechaISO(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12));
  const dias: string[] = [];
  for (let x = lunesDe(primero); x <= ultimo || dias.length % 7; x = sumarDias(x, 1)) dias.push(x);
  const vivas = reservas.filter((r) => ocupa(r) || r.estado === "terminada").sort(porHora);
  return (
    <div className="rounded-3xl bg-carbon/70 p-2 sm:p-4">
      <div className="grid grid-cols-7 gap-1 pb-2 text-center text-xs font-semibold text-niebla sm:gap-2" aria-hidden>
        {["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((x) => <span key={x}>{x}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {dias.map((x) => {
          const suyas = citas(vivas.filter((r) => r.fecha === x));
          const abre = !!horarioDe(x);
          const lleno = ocupacion(reservas, x);
          const porConfirmar = suyas.filter((r) => r.estado === "pendiente").length;
          const fuera = x < primero || x > ultimo;
          return (
            <button
              key={x}
              type="button"
              data-dia={x}
              onClick={() => irA(x)}
              aria-label={`${textoFecha(x)}, ${abre ? `${suyas.length} reservas, ${gente(suyas)} personas` : "cerrado"}`}
              className={`flex min-h-20 flex-col rounded-xl border p-1.5 text-left transition-colors hover:border-oro sm:min-h-32 sm:p-3 ${x === hoy ? "border-led" : "border-linea"} ${fuera ? "opacity-35" : ""} ${abre ? "bg-obsidiana/60" : "bg-transparent"}`}
            >
              <span className="flex w-full items-start justify-between">
                <span className={`text-base font-extrabold leading-none tabular-nums sm:text-lg ${x === hoy ? "text-led" : abre ? "" : "text-niebla"}`}>{textoFecha(x, { day: "numeric" })}</span>
                {porConfirmar > 0 && <span className="grid min-w-5 place-items-center rounded-full bg-oro px-1 text-xs font-bold tabular-nums text-obsidiana">{porConfirmar}</span>}
              </span>
              {suyas.length > 0 && (
                <>
                  <span className="mt-2 hidden w-full space-y-0.5 text-xs sm:block">
                    {suyas.slice(0, 3).map((r) => (
                      <span key={r.id} className={`block truncate ${ESTADOS[r.estado].color}`}><span className="tabular-nums">{hora(r.inicio)}</span> {r.nombre}, {nombreSofa(r.sofa).toLowerCase()}</span>
                    ))}
                    {suyas.length > 3 && <span className="block text-niebla">y {suyas.length - 3} más</span>}
                  </span>
                  <span className="mt-auto pt-2 text-xs text-hueso/80 sm:hidden">{suyas.length} res.</span>
                </>
              )}
              {!abre && <span className="mt-auto hidden text-xs text-niebla sm:block">Cerrado</span>}
              {abre && lleno > 0 && <span className="mt-auto block h-1 w-full overflow-hidden rounded-full bg-white/8"><span className="block h-full rounded-full bg-oro transition-[width] duration-700" style={{ width: `${Math.max(6, lleno)}%` }} /></span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const ORIGEN = { web: Globe, teléfono: Phone, "en el bar": Wine } as const;

export function VistaLista({ hoy, reservas, vacio, abrir, mover, irA }: {
  hoy: string;
  reservas: Reserva[];
  vacio: string;
  abrir: (r: Reserva) => void;
  mover: (r: Reserva, a: EstadoReserva) => void;
  irA: (fecha: string) => void;
}) {
  const lista = [...reservas].sort(porHora);
  const dias = [...new Set(lista.map((r) => r.fecha))];
  if (!dias.length) return <p className="rounded-3xl bg-carbon/70 px-6 py-16 text-center text-niebla">{vacio}</p>;
  return (
    <div className="space-y-5">
      {dias.map((d) => {
        const suyas = lista.filter((r) => r.fecha === d);
        return (
          <section key={d} className="rounded-3xl bg-carbon/70 p-4 sm:p-5">
            <h3 className="flex flex-wrap items-baseline justify-between gap-2">
              <button type="button" onClick={() => irA(d)} className="titular text-2xl transition-colors first-letter:uppercase hover:text-oro-claro">{d === hoy ? "Esta noche" : textoFecha(d)}</button>
              <span className="text-sm text-niebla">{gente(suyas.filter(ocupa))} personas</span>
            </h3>
            <ul className="mt-2 divide-y divide-linea">
              {suyas.map((r) => {
                const Origen = ORIGEN[r.origen];
                const primero = pasosDe(r, hoy).find((p) => p.a !== "cancelada");
                return (
                  <li key={r.id} className="grid grid-cols-[4rem_1fr] items-center gap-x-4 gap-y-2 py-3 sm:grid-cols-[4rem_minmax(0,1fr)_minmax(0,1fr)_9rem]">
                    <span className="text-xl font-extrabold tabular-nums">{hora(r.inicio)}</span>
                    <button type="button" onClick={() => abrir(r)} className="min-w-0 text-left">
                      <span className="flex items-center gap-2 font-bold hover:text-oro-claro">
                        <span className="truncate">{r.estado === "bloqueo" ? r.nota || "Bloqueado" : r.nombre}</span>
                        {r.ocasion && <Cake size={14} className="shrink-0 text-oro" aria-label={r.ocasion} />}
                      </span>
                      <span className={`text-sm font-semibold ${ESTADOS[r.estado].color}`}>{ESTADOS[r.estado].texto}</span>
                    </button>
                    <span className="col-start-2 text-sm leading-relaxed text-niebla sm:col-start-3">
                      <span className="block text-hueso">{nombreSofa(r.sofa)}, {verSala(verSofa(r.sofa)!.sala).nombre}{r.estado !== "bloqueo" && `, ${r.personas} pers.`}</span>
                      {r.estado !== "bloqueo" && (
                        <span className="flex flex-wrap items-center gap-x-3">
                          <span className="flex items-center gap-1.5"><Origen size={13} aria-label={`Entrada: ${r.origen}`} />{r.telefono || "Sin teléfono"}</span>
                          {r.botella && <span>{r.botella}</span>}
                          {r.nota && <span className="flex min-w-0 items-center gap-1.5"><MessageSquareText size={13} className="shrink-0" aria-hidden /><span className="truncate">{r.nota}</span></span>}
                        </span>
                      )}
                    </span>
                    {primero && <button type="button" onClick={() => mover(r, primero.a)} className={`col-start-2 min-h-11 rounded-xl px-3 text-sm font-bold transition-colors sm:col-start-4 ${r.estado === "pendiente" ? "bg-oro text-obsidiana hover:bg-oro-claro" : "border border-linea hover:border-oro"}`}>{primero.texto}</button>}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
