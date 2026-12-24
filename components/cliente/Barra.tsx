"use client";
import { AnimatePresence, motion } from "framer-motion";
import { BellRing, CreditCard, Banknote, Flame, HandPlatter, Music2, Receipt, ShoppingBag, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useBar } from "@/context/BarProvider";
import { useCliente } from "@/context/ClienteProvider";
import { euros, faltaPrecio } from "@/lib/formato";
import { useSeccion } from "@/lib/ganchos";
import { LOCAL } from "@/lib/local";
import { ambiente, vibrar } from "@/lib/sonido";
import type { EstadoPedido, TipoAviso } from "@/lib/tipos";

const ESTADO: Record<EstadoPedido, string> = {
  recibido: "Recibido en barra",
  preparando: "Preparando en barra",
  camino: "De camino a tu mesa",
  entregado: "Servido",
};

/** Barra fija al alcance del pulgar: música, pedido y servicio de mesa */
export function Barra() {
  const { lineas, unidades, subtotal, misPedidos, mesa, abrirCarrito, aviso } = useCliente();
  const [servicio, setServicio] = useState(false);
  const enMarcha = misPedidos.find((p) => p.estado !== "entregado");
  const hayPedido = misPedidos.length > 0;
  const enPortada = useSeccion("inicio");
  const enCarta = useSeccion("carta");
  // Sin nada pedido, el botón lleva a la carta en vez de abrir un pedido vacío
  const llevar = !unidades && !hayPedido && !enCarta;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex flex-col items-center gap-2 px-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] sm:items-end sm:px-6 sm:pb-6">
      <AnimatePresence>
        {aviso && (
          <motion.p
            role="status"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="cristal rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            {aviso}
          </motion.p>
        )}
      </AnimatePresence>
      <AnimatePresence>{servicio && hayPedido && mesa && <Servicio mesa={mesa} cerrar={() => setServicio(false)} />}</AnimatePresence>

      <div className="cristal pointer-events-auto flex items-center gap-1 rounded-full p-1.5 shadow-[0_18px_50px_-12px_rgb(0_0_0/0.9)]">
        {/* En el móvil, con algo en el pedido, el sitio es para el botón de enviar */}
        <div className={unidades ? "max-sm:hidden" : ""}><Musica /></div>
        <button
          type="button"
          onClick={() => (llevar ? document.getElementById("carta")?.scrollIntoView() : abrirCarrito(true))}
          className={`flex min-h-12 items-center gap-2.5 rounded-full px-5 text-sm font-bold transition-colors ${
            unidades || (llevar && !enPortada) ? "bg-oro text-obsidiana hover:bg-oro-claro" : "text-hueso hover:bg-white/8"
          }`}
        >
          {unidades ? (
            <>
              <ShoppingBag size={18} aria-hidden />
              <span className="whitespace-nowrap">Revisar y enviar</span>
              <motion.span key={unidades} initial={{ scale: 1.5 }} animate={{ scale: 1 }} className="grid size-6 place-items-center rounded-full bg-obsidiana text-xs text-oro-claro tabular-nums">
                {unidades}
              </motion.span>
              {!faltaPrecio(lineas) && <span className="tabular-nums">{euros(subtotal)}</span>}
            </>
          ) : enMarcha ? (
            <>
              <span className="latido size-2 rounded-full bg-led" aria-hidden />
              <span aria-live="polite">{ESTADO[enMarcha.estado]}</span>
            </>
          ) : (
            <>
              <ShoppingBag size={18} aria-hidden />
              <span>{hayPedido ? "Mis pedidos" : llevar ? "Pedir" : "Tu pedido"}</span>
            </>
          )}
        </button>
        {hayPedido && (
          <motion.button
            type="button"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 48, opacity: 1 }}
            onClick={() => setServicio((v) => !v)}
            aria-expanded={servicio}
            aria-label="Servicio de mesa"
            className={`grid h-12 shrink-0 place-items-center rounded-full transition-colors ${servicio ? "bg-white/12 text-hueso" : "bg-brasa/18 text-brasa hover:bg-brasa/28"}`}
          >
            {servicio ? <X size={20} /> : <BellRing size={20} />}
          </motion.button>
        )}
      </div>
    </div>
  );
}

function Servicio({ mesa, cerrar }: { mesa: number; cerrar: () => void }) {
  const { estado, hacer } = useBar();
  const { decir } = useCliente();
  const [cuenta, setCuenta] = useState(false);
  const pendiente = (t: TipoAviso) => estado.avisos.some((a) => a.mesa === mesa && a.tipo === t && !a.atendido);

  const pedir = (t: TipoAviso, texto: string) => {
    hacer.avisar(mesa, t);
    vibrar(20);
    decir(texto);
    setCuenta(false);
    if (t !== "carbon") cerrar();
  };
  const fila = "flex min-h-14 w-full items-center gap-3.5 rounded-2xl px-4 text-left text-[15px] font-semibold transition-colors hover:bg-white/8 disabled:hover:bg-transparent";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.98 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="cristal pointer-events-auto w-full max-w-[21rem] origin-bottom rounded-3xl p-2"
      role="group"
      aria-label={`Servicio para la mesa ${mesa}`}
    >
      <button type="button" className={fila} disabled={pendiente("carbon")} onClick={() => pedir("carbon", "Carbón avisado. Ahora te lo cambian")}>
        <Flame size={20} className="text-brasa" aria-hidden />
        <span className="flex-1">Pedir carbón</span>
        {pendiente("carbon") && <Avisado />}
      </button>
      {cuenta ? (
        <div className="grid grid-cols-2 gap-2 p-1">
          {([["cuenta-tarjeta", "Tarjeta", CreditCard], ["cuenta-efectivo", "Efectivo", Banknote]] as const).map(([t, n, Icono]) => (
            <button key={t} type="button" onClick={() => pedir(t, "Cuenta pedida. Ya van para allá")} className="flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-linea text-sm font-semibold transition-colors hover:border-oro">
              <Icono size={18} className="text-oro" aria-hidden /> {n}
            </button>
          ))}
        </div>
      ) : (
        <button type="button" className={fila} disabled={pendiente("cuenta-tarjeta") || pendiente("cuenta-efectivo")} onClick={() => setCuenta(true)}>
          <Receipt size={20} className="text-oro" aria-hidden />
          <span className="flex-1">Pedir la cuenta</span>
          {(pendiente("cuenta-tarjeta") || pendiente("cuenta-efectivo")) && <Avisado />}
        </button>
      )}
      <button type="button" className={fila} disabled={pendiente("camarero")} onClick={() => pedir("camarero", "Avisado. Enseguida se acercan")}>
        <HandPlatter size={20} className="text-led" aria-hidden />
        <span className="flex-1">Llamar al camarero</span>
        {pendiente("camarero") && <Avisado />}
      </button>
    </motion.div>
  );
}

const Avisado = () => <span className="text-xs font-semibold text-niebla">Avisado</span>;

function Musica() {
  const [on, setOn] = useState(false);
  const encendida = useRef(false);
  useEffect(
    () => () => {
      if (encendida.current) ambiente(false);
    },
    [],
  );
  const alternar = () => {
    encendida.current = !on;
    ambiente(!on);
    setOn(!on);
  };
  return (
    <div className="flex items-center">
      <button
        type="button"
        onClick={alternar}
        aria-pressed={on}
        aria-label={on ? "Parar la música ambiente" : "Poner música ambiente"}
        className="grid size-12 place-items-center rounded-full text-hueso transition-colors hover:bg-white/8"
      >
        {on ? (
          <span className="flex h-5 items-center gap-[3px]" aria-hidden>
            {[0.9, 1.3, 0.7, 1.1].map((d, i) => (
              <span key={i} className="h-full w-[3px] rounded-full bg-oro" style={{ animation: `barra ${d}s ease-in-out infinite` }} />
            ))}
          </span>
        ) : (
          <Music2 size={19} />
        )}
      </button>
      {on && LOCAL.playlist && (
        <a href={LOCAL.playlist} target="_blank" rel="noreferrer" className="pr-3 text-xs font-semibold text-oro-claro hover:underline">
          Playlist
        </a>
      )}
    </div>
  );
}
