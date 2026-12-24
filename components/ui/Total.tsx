import { euros, faltaPrecio, totalLineas } from "@/lib/formato";
import { PENDIENTE } from "@/lib/pendiente";
import type { Linea } from "@/lib/tipos";

/** Suma lo que tiene precio y avisa de lo que no, en vez de dar un total falso */
export function Total({ lineas, extra = 0, className = "" }: { lineas: Linea[]; extra?: number; className?: string }) {
  const suma = totalLineas(lineas) + extra;
  const falta = faltaPrecio(lineas);
  return (
    <span className="text-right">
      {(suma > 0 || !falta) && <span className={`block tabular-nums ${className}`}>{euros(suma)}</span>}
      {falta && <span className="block text-xs font-semibold text-oro-claro">{suma > 0 && "+ "}{PENDIENTE}</span>}
    </span>
  );
}
