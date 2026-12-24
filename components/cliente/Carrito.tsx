"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Dices } from "lucide-react";
import { useState } from "react";
import { Boton } from "@/components/ui/Boton";
import { Hoja } from "@/components/ui/Hoja";
import { Contador } from "@/components/ui/Opciones";
import { Total } from "@/components/ui/Total";
import { useBar } from "@/context/BarProvider";
import { useCliente } from "@/context/ClienteProvider";
import { euros, horaDe } from "@/lib/formato";
import { PENDIENTE } from "@/lib/pendiente";
import { timbrePedido, vibrar } from "@/lib/sonido";
import type { EstadoPedido, Linea, Pedido } from "@/lib/tipos";

const PROPINAS = [0, 5, 10, 15];
const PASOS: { id: EstadoPedido; texto: string }[] = [
  { id: "recibido", texto: "Recibido" },
  { id: "preparando", texto: "Preparando en barra" },
  { id: "camino", texto: "De camino a tu mesa" },
];

export function Carrito() {
  const { hacer } = useBar();
  const { carrito, abrirCarrito, lineas, subtotal, unidades, mesa, confirmada, pedirMesa, misPedidos, vaciar } = useCliente();
  const [pct, setPct] = useState(0);
  const [nota, setNota] = useState("");
  const propina = Math.round(subtotal * pct) / 100;

  const enviar = () => {
    const mandar = (m: number) => {
      hacer.enviarPedido(m, lineas, nota.trim(), propina);
      vaciar();
      setNota("");
      setPct(0);
      timbrePedido();
      vibrar([15, 50, 15]);
      abrirCarrito(true);
    };
    if (mesa && confirmada) mandar(mesa);
    else pedirMesa(mandar);
  };

  return (
    <Hoja
      abierta={carrito}
      cerrar={() => abrirCarrito(false)}
      titulo={lineas.length ? "Tu pedido" : misPedidos.length ? `Mesa ${mesa}` : "Tu pedido"}
      forma="lado"
      pie={
        lineas.length > 0 && (
          <>
            <div className="mb-4 flex items-baseline justify-between">
              <span className="text-sm text-niebla">
                {unidades} {unidades === 1 ? "artículo" : "artículos"}
                {propina > 0 && `, propina ${euros(propina)}`}
              </span>
              <Total lineas={lineas} extra={propina} className="titular text-3xl" />
            </div>
            <Boton onClick={enviar} iman={false} className="w-full">
              Enviar a barra{mesa ? `, mesa ${mesa}` : ""}
            </Boton>
          </>
        )
      }
    >
      {lineas.length > 0 && (
        <>
          <ul className="divide-y divide-linea">
            <AnimatePresence initial={false}>
              {lineas.map((l) => (
                <LineaPedido key={l.id} l={l} />
              ))}
            </AnimatePresence>
          </ul>
          <label className="mt-5 block text-sm font-semibold">
            Nota para barra
            <textarea
              value={nota}
              onChange={(e) => setNota(e.target.value)}
              rows={2}
              maxLength={200}
              placeholder="Traed dos boquillas, una copa sin hielo…"
              className="mt-2 w-full resize-none rounded-2xl border border-linea bg-obsidiana px-4 py-3 text-base font-normal placeholder:text-niebla/70 focus:border-oro focus:outline-none"
            />
          </label>
          <fieldset className="mt-5">
            <legend className="mb-2 text-sm font-semibold">Propina, si te apetece</legend>
            <div className="grid grid-cols-4 gap-2">
              {PROPINAS.map((v) => (
                <label key={v} className="flex min-h-12 flex-col items-center justify-center rounded-xl border border-linea text-sm text-niebla transition-colors has-checked:border-oro has-checked:bg-oro/12 has-checked:text-hueso has-focus-visible:outline-2 has-focus-visible:outline-oro-claro">
                  <input type="radio" name="propina" className="sr-only" checked={pct === v} onChange={() => setPct(v)} />
                  <span className="font-semibold">{v ? `${v} %` : "No"}</span>
                  {v > 0 && subtotal > 0 && <span className="text-xs tabular-nums">{euros((subtotal * v) / 100)}</span>}
                </label>
              ))}
            </div>
          </fieldset>
        </>
      )}

      {misPedidos.length > 0 && (
        <div className={lineas.length ? "mt-9" : ""}>
          {lineas.length > 0 && <h3 className="titular mb-3 text-xl">Ya en marcha</h3>}
          <ul className="space-y-3">
            {misPedidos.map((p) => (
              <Seguimiento key={p.id} p={p} />
            ))}
          </ul>
          <p className="mt-5 flex justify-between text-sm">
            <span className="text-niebla">Llevas en la mesa</span>
            <Total lineas={misPedidos.flatMap((p) => p.lineas)} extra={misPedidos.reduce((s, p) => s + p.propina, 0)} className="font-semibold" />
          </p>
        </div>
      )}

      {!lineas.length && !misPedidos.length && (
        <div className="py-14 text-center">
          <p className="titular text-2xl italic text-oro-claro">Aún no has pedido nada.</p>
          <p className="mx-auto mt-3 max-w-[30ch] text-sm text-niebla">Mira la carta o deja que la ruleta elija la cachimba por ti.</p>
          <div className="mt-6 flex justify-center gap-2">
            {[["Ver la carta", "carta"], ["Ir a la ruleta", "ruleta"]].map(([t, id]) => (
              <Boton
                key={id}
                variante="linea"
                className="px-5 text-sm"
                onClick={() => {
                  abrirCarrito(false);
                  setTimeout(() => document.getElementById(id)?.scrollIntoView(), 60);
                }}
              >
                {t}
              </Boton>
            ))}
          </div>
        </div>
      )}
    </Hoja>
  );
}

function LineaPedido({ l }: { l: Linea }) {
  const { cantidad, anotar } = useCliente();
  const [editar, setEditar] = useState(false);
  const notaLibre = l.mezcla ? "" : l.nota;
  return (
    <motion.li layout exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.25 }} className="py-4">
      <div className="flex justify-between gap-4">
        <div className="min-w-0">
          <p className={`titular text-xl leading-tight ${l.mezcla ? "italic text-oro-claro" : ""}`}>{l.nombre}</p>
          {l.mezcla && (
            <p className="mt-1.5 flex items-start gap-1.5 text-sm text-hueso/85">
              <Dices size={15} className="mt-0.5 shrink-0 text-oro" aria-hidden />
              {l.mezcla.base}, {l.mezcla.toque} y {l.mezcla.final}
            </p>
          )}
          {l.opciones.length > 0 && <p className="mt-1 text-sm text-niebla">{l.opciones.join(", ")}</p>}
        </div>
        {l.precio === null ? <span className="max-w-[7.5rem] text-right text-xs leading-snug text-niebla">Precio: <span className="font-semibold text-oro-claro">{PENDIENTE}</span></span> : <span className="shrink-0 font-semibold tabular-nums">{euros(l.precio * l.cantidad)}</span>}
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        {l.mezcla ? (
          <span />
        ) : editar || notaLibre ? (
          <input
            autoFocus={editar}
            value={notaLibre}
            onChange={(e) => anotar(l.id, e.target.value)}
            onBlur={() => setEditar(false)}
            maxLength={80}
            aria-label={`Nota para ${l.nombre}`}
            placeholder="Sin hielo, poco dulce…"
            className="h-10 min-w-0 flex-1 rounded-full border border-linea bg-obsidiana px-4 text-base focus:border-oro focus:outline-none sm:text-sm"
          />
        ) : (
          <button type="button" onClick={() => setEditar(true)} className="min-h-10 text-sm text-oro-claro underline-offset-4 hover:underline">
            Añadir nota
          </button>
        )}
        <Contador valor={l.cantidad} cambiar={(n) => cantidad(l.id, n)} min={0} etiqueta={`Cantidad de ${l.nombre}`} />
      </div>
    </motion.li>
  );
}

function Seguimiento({ p }: { p: Pedido }) {
  const paso = p.estado === "entregado" ? 3 : PASOS.findIndex((x) => x.id === p.estado);
  return (
    <li className="rounded-2xl border border-linea bg-obsidiana/60 p-4">
      <p className="flex justify-between text-sm">
        <span className="font-semibold">Pedido {p.numero}</span>
        <span className="text-niebla tabular-nums">{horaDe(p.creado)}</span>
      </p>
      <p className="mt-1 text-sm leading-relaxed text-niebla">
        {p.lineas.map((l) => `${l.cantidad > 1 ? `${l.cantidad} × ` : ""}${l.nombre}`).join(", ")}
      </p>
      {paso === 3 ? (
        <p className="mt-3 flex items-center gap-2 text-sm text-oro-claro">
          <Check size={16} aria-hidden /> En tu mesa. Que aproveche.
        </p>
      ) : (
        <ol className="mt-4 space-y-0" aria-live="polite">
          {PASOS.map((x, i) => (
            <li key={x.id} className="relative flex items-center gap-3 pb-3 text-sm last:pb-0" aria-current={i === paso ? "step" : undefined}>
              {i < 2 && <span className={`absolute left-[7px] top-4 h-full w-px transition-colors duration-700 ${i < paso ? "bg-oro" : "bg-linea"}`} aria-hidden />}
              <span
                className={`relative size-[15px] shrink-0 rounded-full border transition-all duration-500 ${
                  i < paso ? "border-oro bg-oro" : i === paso ? "border-oro bg-oro/30 shadow-[0_0_14px_var(--color-oro)]" : "border-linea bg-obsidiana"
                }`}
                aria-hidden
              />
              <span className={i === paso ? "font-semibold text-hueso" : "text-niebla"}>{x.texto}</span>
            </li>
          ))}
        </ol>
      )}
    </li>
  );
}
