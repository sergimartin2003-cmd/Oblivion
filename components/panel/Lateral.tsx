"use client";
import { useState } from "react";
import { useBar } from "@/context/BarProvider";
import { Total } from "@/components/ui/Total";
import { reloj } from "@/lib/formato";
import { PENDIENTE } from "@/lib/pendiente";
import { hora, LOCAL } from "@/lib/local";
import { nocheDe } from "@/lib/reservas";
import { nombreSofa } from "@/lib/sofas";

export function Lateral({ ahora, verReservas }: { ahora: number | null; verReservas: () => void }) {
  return (
    <aside className="grid content-start gap-5 md:grid-cols-3 xl:grid-cols-1">
      <Mesas />
      <Esperados ahora={ahora} verReservas={verReservas} />
      <Tiradas ahora={ahora} />
    </aside>
  );
}

const caja = "rounded-3xl bg-carbon/70 p-5";

function Mesas() {
  const { estado, ocupadas, hacer } = useBar();
  const [sel, setSel] = useState<number | null>(null);
  const suyos = sel ? estado.pedidos.filter((p) => p.mesa === sel && !p.cerrado) : [];
  const ocupada = sel !== null && ocupadas.has(sel);
  const accion = "min-h-11 w-full rounded-xl text-sm font-bold transition-colors";
  return (
    <section className={caja}>
      <h2 className="text-sm font-bold">Mesas</h2>
      {!LOCAL.mesasConfirmadas && <p className="mt-1 text-xs text-niebla">Cuántas hay: <span className="font-semibold text-oro-claro">{PENDIENTE}</span></p>}
      <div className="mt-3 grid grid-cols-4 gap-2">
        {Array.from({ length: LOCAL.mesas }, (_, i) => i + 1).map((m) => {
          const avisa = estado.avisos.some((a) => a.mesa === m && !a.atendido);
          const on = ocupadas.has(m);
          return (
            <button
              key={m}
              type="button"
              aria-pressed={sel === m}
              aria-label={`Mesa ${m}, ${on ? "ocupada" : "libre"}${avisa ? ", con aviso" : ""}`}
              onClick={() => setSel(sel === m ? null : m)}
              className={`relative h-12 rounded-xl text-base font-bold tabular-nums transition-colors ${on ? "bg-oro/22 text-oro-claro" : "border border-linea text-niebla hover:text-hueso"} ${sel === m ? "outline-2 outline-offset-2 outline-oro" : ""}`}
            >
              {m}
              {avisa && <span className="latido absolute right-1.5 top-1.5 size-2 rounded-full bg-brasa" aria-hidden />}
            </button>
          );
        })}
      </div>
      {sel !== null && (
        <div className="mt-4 border-t border-linea pt-4">
          <p className="flex items-baseline justify-between">
            <span className="text-xl font-extrabold">Mesa {sel}</span>
            <span className="font-semibold tabular-nums">{suyos.length ? <Total lineas={suyos.flatMap((p) => p.lineas)} extra={suyos.reduce((s, p) => s + p.propina, 0)} /> : ocupada ? "Sin pedidos" : "Libre"}</span>
          </p>
          <div className="mt-3">
            {suyos.length ? (
              <button type="button" className={`${accion} bg-oro text-obsidiana hover:bg-oro-claro`} onClick={() => { hacer.cerrarMesa(sel); setSel(null); }}>
                Cobrada, dejar libre
              </button>
            ) : (
              <button type="button" className={`${accion} border border-linea hover:border-oro`} onClick={() => hacer.marcarMesa(sel, !ocupada)}>
                {ocupada ? "Marcar libre" : "Marcar ocupada"}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

/** Lo que llega esta noche. El calendario entero está en la pestaña Reservas */
function Esperados({ ahora, verReservas }: { ahora: number | null; verReservas: () => void }) {
  const { estado } = useBar();
  const noche = ahora ? nocheDe(ahora) : "";
  const lista = estado.reservas
    .filter((r) => r.fecha === noche && (r.estado === "confirmada" || r.estado === "pendiente"))
    .sort((a, b) => a.inicio - b.inicio);
  return (
    <section className={caja}>
      <h2 className="flex items-baseline justify-between text-sm font-bold">
        Reservas de esta noche
        <button type="button" onClick={verReservas} className="-my-2 py-2 font-semibold text-oro-claro hover:underline">Calendario</button>
      </h2>
      {!lista.length && <p className="mt-3 text-sm text-niebla">No se espera a nadie más.</p>}
      <ul className="mt-1 divide-y divide-linea">
        {lista.slice(0, 6).map((r) => (
          <li key={r.id} className="grid grid-cols-[3.2rem_1fr_auto] gap-x-2 py-2.5 text-sm">
            <span className="font-bold tabular-nums">{hora(r.inicio)}</span>
            <span className="truncate">{r.nombre}, {r.personas}</span>
            <span className={r.estado === "pendiente" ? "text-oro-claro" : "text-niebla"}>{r.estado === "pendiente" ? "Por confirmar" : nombreSofa(r.sofa)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Tiradas({ ahora }: { ahora: number | null }) {
  const { estado } = useBar();
  return (
    <section className={caja}>
      <h2 className="text-sm font-bold">Ruleta en directo</h2>
      {!estado.tiradas.length && <p className="mt-3 text-sm text-niebla">Nadie ha girado todavía.</p>}
      <ul className="mt-1 divide-y divide-linea">
        {estado.tiradas.slice(0, 5).map((t) => (
          <li key={t.id} className="py-3 text-sm">
            <p className="flex justify-between gap-3">
              <span className="titular text-lg italic leading-tight text-oro-claro">{t.mezcla.nombre}</span>
              <span className="shrink-0 tabular-nums text-niebla">{ahora ? reloj(ahora - t.creado) : ""}</span>
            </p>
            <p className="mt-1 text-niebla">
              {t.mezcla.base} + {t.mezcla.toque} + {t.mezcla.final}
              {t.mesa ? `. Mesa ${t.mesa}` : ""}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
