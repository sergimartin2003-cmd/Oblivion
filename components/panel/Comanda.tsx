"use client";
import { motion } from "framer-motion";
import { Dices, Undo2 } from "lucide-react";
import { forwardRef } from "react";
import { useBar } from "@/context/BarProvider";
import { Total } from "@/components/ui/Total";
import { horaDe, reloj } from "@/lib/formato";
import type { EstadoPedido, Pedido } from "@/lib/tipos";

const SIGUIENTE: Partial<Record<EstadoPedido, { a: EstadoPedido; texto: string }>> = {
  recibido: { a: "preparando", texto: "Empezar" },
  preparando: { a: "camino", texto: "Sale a la mesa" },
  camino: { a: "entregado", texto: "Entregado" },
};
const ANTERIOR: Partial<Record<EstadoPedido, EstadoPedido>> = { preparando: "recibido", camino: "preparando", entregado: "camino" };

/** Minutos a partir de los que la espera se marca en naranja */
const TARDE = 8;

export const Comanda = forwardRef<HTMLLIElement, { p: Pedido; ahora: number | null }>(function Comanda({ p, ahora }, ref) {
  const { hacer } = useBar();
  const sig = SIGUIENTE[p.estado];
  const ant = ANTERIOR[p.estado];
  const servido = p.estado === "entregado";
  const espera = ahora ? Math.max(0, (servido ? p.actualizado : ahora) - p.creado) : null;
  const tarde = !servido && espera !== null && espera > TARDE * 60_000;

  return (
    <motion.li
      ref={ref}
      layout
      layoutId={p.id}
      initial={{ opacity: 0, y: -14 }}
      animate={{ opacity: servido ? 0.72 : 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className={`rounded-2xl border bg-obsidiana p-4 ${p.estado === "recibido" ? "border-oro/60" : "border-linea"}`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[2.9rem] font-extrabold leading-[0.8] tracking-tight tabular-nums">
          <span className="sr-only">Mesa </span>
          {p.mesa}
        </p>
        <div className="text-right">
          <p className={`text-xl font-bold tabular-nums ${tarde ? "text-brasa" : servido ? "text-niebla" : "text-hueso"}`}>{espera === null ? "--:--" : reloj(espera)}</p>
          <p className="text-xs tabular-nums text-niebla">
            Pedido {p.numero}, {horaDe(p.creado)}
          </p>
        </div>
      </div>

      <ul className="mt-3 space-y-2.5 border-t border-linea pt-3 text-[15px]">
        {p.lineas.map((l) => (
          <li key={l.id} className="flex gap-2.5">
            <span className="w-6 shrink-0 font-bold tabular-nums text-niebla">{l.cantidad}×</span>
            <div className="min-w-0 flex-1">
              {l.mezcla ? (
                <div className="rounded-xl border border-oro/50 bg-oro/10 px-3 py-2">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-oro">
                    <Dices size={14} aria-hidden /> Ruleta: {l.nombre}
                  </p>
                  <p className="mt-1 font-bold leading-snug text-oro-claro">
                    {l.mezcla.base} + {l.mezcla.toque} + {l.mezcla.final}
                  </p>
                </div>
              ) : (
                <p className="font-semibold leading-snug">{l.nombre}</p>
              )}
              {l.opciones.length > 0 && <p className="mt-1 text-sm leading-snug text-niebla">{l.opciones.join(", ")}</p>}
              {l.nota && !l.mezcla && <p className="mt-1 text-sm font-semibold leading-snug text-led">{l.nota}</p>}
            </div>
          </li>
        ))}
      </ul>
      {p.nota && <p className="mt-3 rounded-xl bg-led/12 px-3 py-2 text-sm font-semibold leading-snug text-led">{p.nota}</p>}

      <div className="mt-4 flex items-center gap-2">
        {sig && (
          <button
            type="button"
            onClick={() => hacer.moverPedido(p.id, sig.a)}
            className={`min-h-12 flex-1 rounded-xl px-4 text-sm font-bold transition-colors ${
              p.estado === "recibido" ? "bg-oro text-obsidiana hover:bg-oro-claro" : p.estado === "camino" ? "bg-led text-obsidiana hover:bg-hueso" : "bg-hueso text-obsidiana hover:bg-oro-claro"
            }`}
          >
            {sig.texto}
          </button>
        )}
        {servido && <span className="flex flex-1 text-sm text-niebla [&>span]:text-left"><Total lineas={p.lineas} /></span>}
        {ant && (
          <button type="button" onClick={() => hacer.moverPedido(p.id, ant)} aria-label={`Devolver el pedido ${p.numero} al paso anterior`} className="grid size-12 place-items-center rounded-xl border border-linea text-niebla transition-colors hover:border-hueso/40 hover:text-hueso">
            <Undo2 size={17} />
          </button>
        )}
      </div>
    </motion.li>
  );
});
