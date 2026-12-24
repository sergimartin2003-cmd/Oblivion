"use client";
import { Cake, Plus } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { hora, horarioDe } from "@/lib/local";
import { choque, ESTADOS, minutosDe, nocheDe, ocupa } from "@/lib/reservas";
import { nombreSofa, textoPlazas, SALAS, SOFAS, type SalaId, type Sofa } from "@/lib/sofas";
import { vibrar } from "@/lib/sonido";
import type { Reserva } from "@/lib/tipos";

const FILA = 48;
const GRUPO = 30;
const PASO = 15;
/** Minutos de cortesía antes de marcar un retraso */
const CORTESIA = 15;

interface Gesto { r: Reserva; modo: "mover" | "alargar"; x: number; y: number; activo: boolean; espera?: ReturnType<typeof setTimeout> }
type Hueco = Pick<Reserva, "sofa" | "inicio" | "duracion">;

/** Una fila por sofá y las horas en horizontal. Las reservas se arrastran para cambiarlas de sofá o de hora */
export function VistaNoche({ fecha, reservas, sala, ahora, abrir, crear, mover }: {
  fecha: string;
  reservas: Reserva[];
  sala: SalaId | null;
  ahora: number | null;
  abrir: (r: Reserva) => void;
  crear: (sofa: number, inicio: number) => void;
  mover: (r: Reserva, h: Hueco) => void;
}) {
  const h = horarioDe(fecha);
  const lienzo = useRef<HTMLDivElement>(null);
  const gesto = useRef<Gesto | null>(null);
  const acaba = useRef(0);
  const [vuelo, setVuelo] = useState<(Hueco & { id: string; mal: boolean }) | null>(null);
  const [hueco, setHueco] = useState<{ sofa: number; inicio: number } | null>(null);

  const { filas, grupos, alto } = useMemo(() => {
    const filas: { s: Sofa; y: number }[] = [];
    const grupos: { nombre: string; y: number }[] = [];
    let y = 0;
    for (const g of SALAS.filter((x) => !sala || x.id === sala)) {
      grupos.push({ nombre: g.nombre, y });
      y += GRUPO;
      for (const s of SOFAS.filter((x) => x.sala === g.id)) {
        filas.push({ s, y });
        y += FILA;
      }
    }
    return { filas, grupos, alto: y };
  }, [sala]);

  // En táctil, mientras se arrastra una reserva la página no debe desplazarse
  useEffect(() => {
    const l = lienzo.current;
    const parar = (e: TouchEvent) => gesto.current?.activo && e.preventDefault();
    l?.addEventListener("touchmove", parar, { passive: false });
    return () => l?.removeEventListener("touchmove", parar);
  }, [h]);

  if (!h)
    return (
      <div className="grid min-h-72 place-items-center rounded-3xl bg-carbon/70 p-8 text-center">
        <p><span className="titular block text-4xl italic text-oro-claro">Cerrado</span><span className="mt-2 block text-niebla">Los lunes no se abre. Pasa a otra noche.</span></p>
      </div>
    );

  const total = h.cierra - h.abre;
  const pct = (min: number) => `${((min - h.abre) / total) * 100}%`;
  const filaDe = (n: number) => filas.find((f) => f.s.n === n);
  const horas = Array.from({ length: Math.floor(total / 60) + 1 }, (_, i) => h.abre + i * 60);
  const suya = ahora !== null && nocheDe(ahora) === fecha;
  const min = ahora !== null ? minutosDe(ahora, fecha) : 0;
  const visibles = reservas.filter((r) => r.fecha === fecha && (ocupa(r) || r.estado === "terminada") && filaDe(r.sofa));

  const destino = (g: Gesto, e: PointerEvent): Hueco => {
    const w = lienzo.current!.getBoundingClientRect().width;
    const dt = Math.round((((e.clientX - g.x) / w) * total) / PASO) * PASO;
    if (g.modo === "alargar") return { sofa: g.r.sofa, inicio: g.r.inicio, duracion: Math.max(30, Math.min(h.cierra - g.r.inicio, g.r.duracion + dt)) };
    const y = filaDe(g.r.sofa)!.y + (e.clientY - g.y);
    const cerca = filas.reduce((a, b) => (Math.abs(b.y - y) < Math.abs(a.y - y) ? b : a));
    return { sofa: cerca.s.n, duracion: g.r.duracion, inicio: Math.max(h.abre, Math.min(h.cierra - g.r.duracion, g.r.inicio + dt)) };
  };
  const volar = (g: Gesto, e: PointerEvent) => {
    const d = destino(g, e);
    setVuelo({ ...d, id: g.r.id, mal: !!choque(reservas, { ...d, fecha }, g.r.id) });
  };
  const soltar = () => {
    clearTimeout(gesto.current?.espera);
    gesto.current = null;
    setVuelo(null);
  };
  const bajar = (e: PointerEvent<HTMLElement>, r: Reserva, modo: Gesto["modo"]) => {
    if (e.button || !ocupa(r)) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const g: Gesto = { r, modo, x: e.clientX, y: e.clientY, activo: false };
    // Con el dedo hay que mantener pulsado, para no confundirlo con desplazarse
    if (e.pointerType !== "mouse")
      g.espera = setTimeout(() => {
        g.activo = true;
        vibrar(15);
        setVuelo({ id: r.id, sofa: r.sofa, inicio: r.inicio, duracion: r.duracion, mal: false });
      }, 280);
    gesto.current = g;
  };
  const arrastrar = (e: PointerEvent) => {
    const g = gesto.current;
    if (!g) return;
    if (!g.activo) {
      if (Math.hypot(e.clientX - g.x, e.clientY - g.y) < 6) return;
      if (e.pointerType !== "mouse") return soltar();
      g.activo = true;
    }
    volar(g, e);
  };
  const levantar = (e: PointerEvent) => {
    const g = gesto.current;
    if (g?.activo) {
      acaba.current = e.timeStamp;
      const d = destino(g, e);
      if (d.sofa !== g.r.sofa || d.inicio !== g.r.inicio || d.duracion !== g.r.duracion) mover(g.r, d);
    }
    soltar();
  };
  const huecoEn = (e: { clientX: number }, s: Sofa) => {
    const c = lienzo.current!.getBoundingClientRect();
    const t = h.abre + Math.floor((((e.clientX - c.left) / c.width) * total) / 30) * 30;
    return { sofa: s.n, inicio: Math.max(h.abre, Math.min(h.cierra - 30, t)) };
  };

  return (
    <div className="max-h-[80svh] overflow-auto overscroll-x-contain rounded-3xl bg-carbon/70">
      <div className="grid min-w-[66rem] grid-cols-[6.75rem_minmax(0,1fr)]">
        <div className="sticky left-0 top-0 z-30 h-10 border-b border-linea bg-carbon" />
        <div className="sticky top-0 z-20 h-10 border-b border-linea bg-carbon">
          {horas.map((t) => (
            <span key={t} className={`absolute top-2.5 text-xs font-semibold tabular-nums text-niebla ${t === h.abre ? "" : t === h.cierra ? "-translate-x-[calc(100%+8px)]" : "-translate-x-1/2"}`} style={{ left: pct(t) }}>{hora(t)}</span>
          ))}
          {suya && min > h.abre && min < h.cierra && <span className="absolute top-1.5 z-10 -translate-x-1/2 rounded-md bg-led px-1.5 py-0.5 text-xs font-bold tabular-nums text-obsidiana" style={{ left: pct(min) }}>{hora(Math.floor(min))}</span>}
        </div>

        <div className="sticky left-0 z-10 border-r border-linea bg-carbon" style={{ height: alto }}>
          {grupos.map((g) => <p key={g.nombre} className="absolute inset-x-0 flex items-end px-3 pb-1 text-xs font-bold text-oro" style={{ top: g.y, height: GRUPO }}>{g.nombre}</p>)}
          {filas.map(({ s, y }) => (
            <p key={s.n} className="absolute inset-x-0 flex flex-col justify-center border-t border-linea px-3 leading-tight" style={{ top: y, height: FILA }}>
              <span className="text-sm font-bold">{nombreSofa(s.n)}</span>
              <span className="text-[11px] leading-[1.15] text-niebla">{textoPlazas(s)}</span>
            </p>
          ))}
        </div>

        <div ref={lienzo} data-lienzo className="relative" style={{ height: alto }}>
          {horas.map((t) => <span key={t} aria-hidden className="absolute inset-y-0 w-px bg-linea/70" style={{ left: pct(t) }} />)}
          {filas.map(({ s, y }) => (
            <div
              key={s.n}
              data-fila={s.n}
              className="absolute inset-x-0 cursor-copy border-t border-linea hover:bg-white/[0.02]"
              style={{ top: y, height: FILA }}
              onPointerMove={(e) => e.pointerType === "mouse" && !gesto.current && setHueco(huecoEn(e, s))}
              onPointerLeave={() => setHueco(null)}
              onClick={(e) => {
                const n = huecoEn(e, s);
                crear(n.sofa, n.inicio);
              }}
            />
          ))}
          {hueco && !vuelo && filaDe(hueco.sofa) && !choque(reservas, { ...hueco, fecha, duracion: 30 }) && (
            <span aria-hidden className="pointer-events-none absolute flex items-center gap-1 rounded-lg border border-dashed border-oro/60 px-2 text-xs font-semibold tabular-nums text-oro-claro" style={{ top: filaDe(hueco.sofa)!.y + 5, height: FILA - 10, left: pct(hueco.inicio) }}>
              <Plus size={14} /> {hora(hueco.inicio)}
            </span>
          )}

          {visibles.map((r) => {
            const v = vuelo?.id === r.id ? vuelo : null;
            const p = v ?? r;
            const f = filaDe(p.sofa);
            if (!f) return null;
            const tarde = suya && r.estado === "confirmada" && min > r.inicio + CORTESIA;
            const bloqueo = r.estado === "bloqueo";
            return (
              <div
                key={r.id}
                className={`absolute ${v ? "z-20" : ocupa(r) ? "z-10" : ""} ${v ? "" : "transition-[left,top,width] duration-300 ease-humo"}`}
                style={{ top: f.y + 4, height: FILA - 8, left: `calc(${pct(p.inicio)} + 1px)`, width: `calc(${(p.duracion / total) * 100}% - 3px)` }}
              >
                <button
                  type="button"
                  data-reserva={r.id}
                  aria-label={`${bloqueo ? `Bloqueado. ${r.nota}` : `${r.nombre}, ${r.personas} personas`}, ${nombreSofa(r.sofa)}, de ${hora(r.inicio)} a ${hora(r.inicio + r.duracion)}, ${ESTADOS[r.estado].texto}${tarde ? ", con retraso" : ""}`}
                  onPointerDown={(e) => bajar(e, r, "mover")}
                  onPointerMove={arrastrar}
                  onPointerUp={levantar}
                  onPointerCancel={soltar}
                  onContextMenu={(e) => gesto.current && e.preventDefault()}
                  onClick={(e) => e.timeStamp - acaba.current > 80 && abrir(r)}
                  className={`flex size-full select-none flex-col justify-center overflow-hidden rounded-lg border px-2.5 text-left leading-tight ${ESTADOS[r.estado].bloque} ${v ? `cursor-grabbing shadow-2xl ${v.mal ? "!border-brasa !bg-brasa !text-obsidiana" : "ring-2 ring-oro-claro"}` : ocupa(r) ? "cursor-grab" : "opacity-60"} ${tarde ? "ring-2 ring-brasa" : ""}`}
                >
                  <span className="flex w-full items-center gap-1.5 truncate text-[13px] font-bold">
                    {r.ocasion === "Cumpleaños" && <Cake size={13} className="shrink-0" aria-hidden />}
                    <span className="truncate">{bloqueo ? r.nota || "Bloqueado" : r.nombre}</span>
                    {!bloqueo && <span className="ml-auto shrink-0 tabular-nums">{r.personas} p.</span>}
                  </span>
                  <span className="truncate text-xs tabular-nums opacity-80">
                    {v?.mal ? "Ocupado" : `${hora(p.inicio)} a ${hora(p.inicio + p.duracion)}`}
                    {!v && tarde && <b className="text-brasa"> +{Math.floor(min - r.inicio)} min</b>}
                    {!v && !tarde && r.botella && `, ${r.botella}`}
                  </span>
                </button>
                {ocupa(r) && (
                  <span
                    aria-hidden
                    onPointerDown={(e) => bajar(e, r, "alargar")}
                    onPointerMove={arrastrar}
                    onPointerUp={levantar}
                    onPointerCancel={soltar}
                    className="absolute inset-y-0 -right-1 w-3 cursor-ew-resize"
                  />
                )}
              </div>
            );
          })}
          {suya && min > h.abre && min < h.cierra && <span aria-hidden className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-led shadow-[0_0_12px_var(--color-led)]" style={{ left: pct(min) }} />}
        </div>
      </div>
    </div>
  );
}
