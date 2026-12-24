"use client";
import { useEffect, useState } from "react";
import { Boton } from "@/components/ui/Boton";
import { Hoja } from "@/components/ui/Hoja";
import { useCliente } from "@/context/ClienteProvider";
import { LOCAL } from "@/lib/local";
import { PENDIENTE } from "@/lib/pendiente";

export function SelectorMesa() {
  const { selector, cerrarSelector, confirmarMesa, mesa } = useCliente();
  const [n, setN] = useState<number | null>(mesa);
  const [mayor, setMayor] = useState(false);
  useEffect(() => {
    if (selector) setN(mesa);
  }, [selector, mesa]);

  return (
    <Hoja
      abierta={selector}
      cerrar={cerrarSelector}
      titulo="¿En qué mesa estás?"
      pie={
        <Boton disabled={!n || !mayor} iman={false} className="w-full" onClick={() => n && confirmarMesa(n)}>
          {!n ? "Elige tu mesa" : !mayor ? "Confirma que sois mayores de 18" : `Estoy en la mesa ${n}`}
        </Boton>
      }
    >
      <p className="text-sm text-niebla">El número está en el QR de la mesa.</p>
      <div className="mt-5 grid grid-cols-4 gap-2" role="radiogroup" aria-label="Número de mesa">
        {Array.from({ length: LOCAL.mesas }, (_, i) => i + 1).map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={n === m}
            onClick={() => setN(m)}
            className={`grid h-16 place-items-center rounded-2xl border text-xl font-bold tabular-nums transition-colors ${
              n === m ? "border-oro bg-oro text-obsidiana" : "border-linea text-hueso hover:border-oro/60"
            }`}
          >
            {m}
          </button>
        ))}
      </div>
      {!LOCAL.mesasConfirmadas && <p className="mt-3 text-sm text-niebla">Cuántas mesas hay: <span className="font-semibold text-oro-claro">{PENDIENTE}</span></p>}
      <label className="mt-6 flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-hueso/85">
        <input type="checkbox" checked={mayor} onChange={(e) => setMayor(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-oro" />
        Todos en la mesa somos mayores de 18 años. Nos pueden pedir el DNI.
      </label>
    </Hoja>
  );
}
