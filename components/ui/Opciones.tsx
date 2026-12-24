"use client";
import { Minus, Plus } from "lucide-react";
import { useId } from "react";

interface Opcion {
  id: string;
  detalle?: string;
  /** Se ve, pero no se puede elegir */
  pendiente?: boolean;
}

/** Grupo de opciones excluyentes con pinta de fichas. Por debajo son radios de verdad */
export function Opciones({ titulo, lista, valor, cambiar, columnas = false }: {
  titulo: string;
  lista: Opcion[];
  valor: string | null;
  cambiar: (v: string) => void;
  columnas?: boolean;
}) {
  const nombre = useId();
  return (
    <fieldset className="mt-6 first:mt-2">
      <legend className="mb-3 text-sm font-semibold text-hueso">{titulo}</legend>
      <div className={columnas ? "grid grid-cols-3 gap-2" : "flex flex-wrap gap-2"}>
        {lista.map((o) => (
          <label
            key={o.id}
            className="flex min-h-11 flex-col justify-center rounded-2xl border border-linea px-3 py-2 text-sm sm:px-4 text-niebla transition-colors hover:border-oro/60 has-disabled:cursor-default has-disabled:border-dashed has-disabled:text-oro-claro has-disabled:hover:border-linea has-checked:border-oro has-checked:bg-oro/12 has-checked:text-hueso has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-oro-claro"
          >
            <input type="radio" className="sr-only" name={nombre} disabled={o.pendiente} checked={valor === o.id} onChange={() => cambiar(o.id)} />
            <span className="font-semibold">{o.id}</span>
            {o.detalle && <span className="mt-0.5 text-xs leading-snug text-niebla">{o.detalle}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Contador({ valor, cambiar, min = 1, max = 20, etiqueta }: {
  valor: number;
  cambiar: (n: number) => void;
  min?: number;
  max?: number;
  etiqueta: string;
}) {
  const b = "grid size-10 place-items-center rounded-full text-hueso transition-colors hover:bg-white/10 disabled:opacity-30";
  return (
    <div className="inline-flex items-center rounded-full border border-linea" role="group" aria-label={etiqueta}>
      <button type="button" className={b} onClick={() => cambiar(valor - 1)} disabled={valor <= min} aria-label="Quitar uno">
        <Minus size={16} />
      </button>
      <span className="w-6 text-center text-sm font-bold tabular-nums" aria-live="polite">{valor}</span>
      <button type="button" className={b} onClick={() => cambiar(valor + 1)} disabled={valor >= max} aria-label="Añadir uno">
        <Plus size={16} />
      </button>
    </div>
  );
}
