"use client";
import { Check, Search } from "lucide-react";
import { useId, useRef, useState } from "react";
import { conMarca, RUBIO } from "@/lib/carta";

/** Sin tildes ni mayúsculas, para que «pina» encuentre «Piña» */
const plano = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Son muchos para enseñarlos siempre: se busca o se baja por marcas, y al elegir uno la lista se recoge */
export function SaborRubio({ valor, cambiar }: { valor: string | null; cambiar: (v: string) => void }) {
  const [abierta, setAbierta] = useState(!valor);
  const [busca, setBusca] = useState("");
  const titulo = useId();
  const elegido = useRef<HTMLButtonElement>(null);

  if (valor && !abierta)
    return (
      <div className="mt-2">
        <p className="mb-3 text-sm font-semibold">Sabor</p>
        <button ref={elegido} type="button" onClick={() => setAbierta(true)} className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-oro bg-oro/12 px-4 py-2 text-left">
          <Check size={18} aria-hidden className="shrink-0 text-oro-claro" />
          <span className="min-w-0 flex-1 font-semibold">{valor}</span>
          <span className="shrink-0 text-sm text-niebla underline underline-offset-4">Cambiar</span>
        </button>
      </div>
    );

  const q = plano(busca.trim());
  const grupos = RUBIO.map((g) => ({ ...g, sabores: plano(g.marca).includes(q) ? g.sabores : g.sabores.filter((s) => plano(s).includes(q)) })).filter((g) => g.sabores.length);
  const elegir = (v: string) => {
    cambiar(v);
    setAbierta(false);
    setBusca("");
    // El botón tocado desaparece: el foco pasa al sabor elegido
    requestAnimationFrame(() => {
      elegido.current?.focus({ preventScroll: true });
      elegido.current?.scrollIntoView({ block: "center" });
    });
  };

  return (
    <div className="mt-2" role="group" aria-labelledby={titulo}>
      <p id={titulo} className="text-sm font-semibold">Sabor</p>
      <label className="relative mt-3 block">
        <span className="sr-only">Buscar sabor o marca</span>
        <Search size={18} aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-niebla" />
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Busca un sabor o una marca"
          autoComplete="off"
          className="h-12 w-full rounded-2xl border border-linea bg-obsidiana pl-11 pr-4 text-base text-hueso placeholder:text-niebla/70 focus:border-oro focus:outline-none"
        />
      </label>
      <div className="mt-5 space-y-5">
        {grupos.map(({ marca, sabores }) => (
          <div key={marca}>
            <p className="mb-2 text-sm font-bold text-oro-claro">{marca || "Otros sabores"}</p>
            <div className="flex flex-wrap gap-2">
              {sabores.map((s) => {
                const v = conMarca(s, marca);
                return (
                  <button key={s} type="button" aria-label={v} aria-pressed={valor === v} onClick={() => elegir(v)} className="min-h-11 rounded-2xl border border-linea px-4 text-left text-sm font-semibold text-niebla transition-colors hover:border-oro/60 hover:text-hueso aria-pressed:border-oro aria-pressed:bg-oro/12 aria-pressed:text-hueso">
                    {s}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        {!grupos.length && <p className="text-sm text-niebla">No tenemos ninguno que se llame así. Prueba con otra palabra o borra la búsqueda para verlos todos.</p>}
      </div>
    </div>
  );
}
