"use client";
import { useState } from "react";
import { useBar } from "@/context/BarProvider";
import { euros, reloj, totalPedido } from "@/lib/formato";
import { LOCAL } from "@/lib/local";

export function Lateral({ ahora }: { ahora: number | null }) {
  return (
    <aside className="grid content-start gap-5 md:grid-cols-3 xl:grid-cols-1">
      <Mesas />
      <Reservas />
      <Tiradas ahora={ahora} />
    </aside>
  );
}

const caja = "rounded-3xl bg-carbon/70 p-5";

function Mesas() {
  const { estado, ocupadas, hacer } = useBar();
  const [sel, setSel] = useState<number | null>(null);
  const suyos = sel ? estado.pedidos.filter((p) => p.mesa === sel && !p.cerrado) : [];
  const total = suyos.reduce((s, p) => s + totalPedido(p) + p.propina, 0);
  const ocupada = sel !== null && ocupadas.has(sel);
  const accion = "min-h-11 w-full rounded-xl text-sm font-bold transition-colors";
  return (
    <section className={caja}>
      <h2 className="text-sm font-bold">Mesas</h2>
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
            <span className="font-semibold tabular-nums">{suyos.length ? euros(total) : ocupada ? "Sin pedidos" : "Libre"}</span>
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

function Reservas() {
  const { estado, hacer } = useBar();
  const lista = [...estado.reservas].filter((r) => r.estado !== "rechazada").sort((a, b) => (a.estado === b.estado ? a.fecha.localeCompare(b.fecha) : a.estado === "pendiente" ? -1 : 1));
  return (
    <section className={caja}>
      <h2 className="text-sm font-bold">Reservados</h2>
      {!lista.length && <p className="mt-3 text-sm text-niebla">Sin reservas por ahora.</p>}
      <ul className="mt-1 divide-y divide-linea">
        {lista.map((r) => (
          <li key={r.id} className="py-3 text-sm">
            <p className="flex justify-between gap-3 font-semibold">
              <span>{r.nombre}, {r.personas} pers.</span>
              <span className="tabular-nums">
                {new Date(`${r.fecha}T12:00`).toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" })}, {r.hora}
              </span>
            </p>
            <p className="mt-1 text-niebla">{r.zona}. {r.botella}</p>
            <a href={`tel:${r.telefono.replace(/\s/g, "")}`} className="mt-1 inline-block py-1 text-oro-claro hover:underline">{r.telefono}</a>
            {r.estado === "pendiente" ? (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => hacer.resolverReserva(r.id, "confirmada")} className="min-h-11 rounded-xl bg-oro font-bold text-obsidiana transition-colors hover:bg-oro-claro">Confirmar</button>
                <button type="button" onClick={() => hacer.resolverReserva(r.id, "rechazada")} className="min-h-11 rounded-xl border border-linea font-semibold transition-colors hover:border-brasa hover:text-brasa">Rechazar</button>
              </div>
            ) : (
              <p className="mt-1 font-semibold text-led">Confirmada</p>
            )}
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
              {t.mezcla.base}, {t.mezcla.toque}, {t.mezcla.final}
              {t.mesa ? `. Mesa ${t.mesa}` : ""}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
