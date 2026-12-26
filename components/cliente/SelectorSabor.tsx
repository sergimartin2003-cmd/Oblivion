"use client";
import { Check, Search } from "lucide-react";
import { useId, useRef, useState } from "react";
import { conMarca } from "@/lib/carta";
import { agrupar } from "@/lib/menu";
import type { Sabor } from "@/lib/tipos";

/** Sin tildes ni mayúsculas, para que «pina» encuentre «Piña» */
const plano = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Solo los sabores del tabaco elegido. Si son muchos se pueden buscar, y al elegir uno la lista se recoge */
export function SelectorSabor({ sabores, mezclados, valor, cambiar }: { sabores: Sabor[]; mezclados: boolean; valor: Sabor | null; cambiar: (s: Sabor) => void }) {
  const [abierta, setAbierta] = useState(!valor);
  const [busca, setBusca] = useState("");
  const titulo = useId();
  const elegido = useRef<HTMLButtonElement>(null);

  if (valor && !abierta)
    return (
      <div className="mt-6 first:mt-2">
        <p className="mb-3 text-sm font-semibold">Sabor</p>
        <button ref={elegido} type="button" onClick={() => setAbierta(true)} className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-oro bg-oro/12 px-4 py-2 text-left">
          <Check size={18} aria-hidden className="shrink-0 text-oro-claro" />
          <span className="min-w-0 flex-1 font-semibold">{conMarca(valor)}</span>
          <span className="shrink-0 text-sm text-niebla underline underline-offset-4">Cambiar</span>
        </button>
      </div>
    );

  const q = plano(busca.trim());
  const grupos = agrupar(sabores.filter((s) => plano(conMarca(s)).includes(q)), mezclados);
  const elegir = (s: Sabor) => {
    cambiar(s);
    setAbierta(false);
    setBusca("");
    // El botón tocado desaparece: el foco pasa al sabor elegido
    requestAnimationFrame(() => {
      elegido.current?.focus({ preventScroll: true });
      elegido.current?.scrollIntoView({ block: "center" });
    });
  };

  return (
    <div className="mt-6 first:mt-2" role="group" aria-labelledby={titulo}>
      <p id={titulo} className="text-sm font-semibold">Sabor</p>
      {sabores.length > 12 && (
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
      )}
      <div className={`space-y-5 ${sabores.length > 12 ? "mt-5" : "mt-3"}`}>
        {grupos.map((g) => (
          <div key={g.titulo}>
            {grupos.length > 1 && <p className="mb-2 text-sm font-bold text-oro-claro">{g.titulo}</p>}
            <div className="flex flex-wrap gap-2">
              {g.sabores.map((s) => (
                <button key={s.id} type="button" aria-label={conMarca(s)} aria-pressed={valor?.id === s.id} onClick={() => elegir(s)} className="min-h-11 rounded-2xl border border-linea px-4 py-2 text-left text-sm font-semibold text-niebla transition-colors hover:border-oro/60 hover:text-hueso aria-pressed:border-oro aria-pressed:bg-oro/12 aria-pressed:text-hueso">
                  {s.nombre}
                </button>
              ))}
            </div>
          </div>
        ))}
        {!grupos.length && <p className="text-sm text-niebla">{sabores.length ? "No tenemos ninguno que se llame así. Prueba con otra palabra o borra la búsqueda para verlos todos." : "Ahora mismo no queda ningún sabor de este tabaco."}</p>}
      </div>
    </div>
  );
}
