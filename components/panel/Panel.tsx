"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Banknote, BellRing, CreditCard, Eraser, Flame, HandPlatter, QrCode, Volume2, VolumeX, Zap } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useBar } from "@/context/BarProvider";
import { CARTA } from "@/lib/carta";
import { AVISO, euros, faltaPrecio, reloj, totalPedido } from "@/lib/formato";
import { useAhora } from "@/lib/ganchos";
import { LOCAL } from "@/lib/local";
import { PENDIENTE } from "@/lib/pendiente";
import { MENU_BASE } from "@/lib/menu";
import { alAzar, carretesDe, crearMezcla, sortear } from "@/lib/ruleta";
import { activarAudio, timbrePedido, timbreUrgente, vibrar } from "@/lib/sonido";
import type { Aviso, Pedido, TipoAviso } from "@/lib/tipos";
import { uid } from "@/lib/formato";
import { Calendario } from "./Calendario";
import { Comanda } from "./Comanda";
import { Lateral } from "./Lateral";

const ICONO: Record<TipoAviso, typeof Flame> = {
  carbon: Flame,
  camarero: HandPlatter,
  "cuenta-tarjeta": CreditCard,
  "cuenta-efectivo": Banknote,
};

const COLUMNAS: { titulo: string; vacio: string; entra: (p: Pedido) => boolean }[] = [
  { titulo: "Nuevos", vacio: "Nada pendiente. Cuando entre un pedido, suena aquí.", entra: (p) => p.estado === "recibido" },
  { titulo: "En preparación", vacio: "Barra y cachimbero libres.", entra: (p) => p.estado === "preparando" || p.estado === "camino" },
  { titulo: "Entregados", vacio: "Aún no se ha servido nada en este turno.", entra: (p) => p.estado === "entregado" },
];

export function Panel() {
  const { estado, hacer, listo, libres } = useBar();
  const ahora = useAhora(1000);
  const [sonido, setSonido] = useState(false);
  const [vista, setVista] = useState<"comandas" | "reservas">("comandas");
  const vistos = useRef<{ pedidos: Set<string>; avisos: Set<string>; reservas: Set<string> } | null>(null);
  const pendientes = estado.avisos.filter((a) => !a.atendido).sort((a, b) => a.creado - b.creado);

  const porConfirmar = estado.reservas.filter((r) => r.estado === "pendiente").length;

  // /panel#reservas abre directamente el calendario
  useEffect(() => {
    const leer = () => setVista(location.hash === "#reservas" ? "reservas" : "comandas");
    leer();
    addEventListener("hashchange", leer);
    return () => removeEventListener("hashchange", leer);
  }, []);
  const verVista = (v: typeof vista) => {
    setVista(v);
    history.replaceState(null, "", v === "reservas" ? "#reservas" : location.pathname);
    scrollTo({ top: 0, behavior: "instant" });
  };

  // Suena solo con lo que entra después de abrir el panel
  useEffect(() => {
    if (!listo) return;
    const antes = vistos.current;
    vistos.current = { pedidos: new Set(estado.pedidos.map((p) => p.id)), avisos: new Set(estado.avisos.map((a) => a.id)), reservas: new Set(estado.reservas.map((r) => r.id)) };
    if (!antes) return;
    const avisoNuevo = estado.avisos.some((a) => !a.atendido && !antes.avisos.has(a.id));
    const pedidoNuevo = estado.pedidos.some((p) => p.estado === "recibido" && !antes.pedidos.has(p.id));
    const reservaNueva = estado.reservas.some((r) => r.estado === "pendiente" && !antes.reservas.has(r.id));
    if (avisoNuevo) {
      vibrar([80, 60, 80]);
      if (sonido) timbreUrgente();
    } else if (pedidoNuevo || reservaNueva) {
      vibrar(60);
      if (sonido) timbrePedido();
    }
  }, [estado.pedidos, estado.avisos, estado.reservas, listo, sonido]);

  const simular = () => {
    const mesa = 1 + Math.floor(Math.random() * LOCAL.mesas);
    const mezcla = crearMezcla(...(sortear(carretesDe(MENU_BASE, "fusion"), new Set()) as Parameters<typeof crearMezcla>));
    const extra = alAzar(CARTA.filter((p) => p.grupo === "Refrescos y cervezas" && !p.agotado));
    hacer.girar(mesa, mezcla);
    hacer.enviarPedido(
      mesa,
      [
        { id: uid(), productoId: "mezcla", nombre: mezcla.nombre, precio: 14, cantidad: 1, cat: "shishas", opciones: ["Tabaco fusión", "Kaloud", "Agua", "2 boquillas"], mezcla, nota: "" },
        { id: uid(), productoId: extra.id, nombre: extra.nombre, precio: extra.precio, cantidad: 2, cat: extra.cat, opciones: [], nota: "" },
      ],
      "",
      0,
    );
  };

  const boton = "flex min-h-11 items-center gap-2 rounded-full border border-linea px-4 text-sm font-semibold text-hueso/85 transition-colors hover:border-oro hover:text-oro-claro";
  return (
    <div className="min-h-[100svh] pb-10">
      <header className="sticky top-0 z-30 border-b border-linea bg-obsidiana/90 backdrop-blur-lg">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 lg:px-6">
          <Link href="/" className="titular text-2xl">Oblivion</Link>
          <span className="text-sm tabular-nums text-niebla">
            {ahora ? new Date(ahora).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }) : "--:--"}
            {listo && LOCAL.mesasConfirmadas && `, ${libres} ${libres === 1 ? "mesa libre" : "mesas libres"}`}
          </span>
          <div className="order-last flex w-full rounded-full border border-linea p-0.5 md:order-none md:w-auto" role="group" aria-label="Qué ver">
            {([["comandas", "Comandas"], ["reservas", "Reservas"]] as const).map(([v, t]) => (
              <button key={v} type="button" aria-pressed={vista === v} onClick={() => verVista(v)} className="relative flex min-h-10 flex-1 items-center justify-center gap-2 rounded-full px-5 text-sm font-bold text-niebla transition-colors hover:text-hueso aria-pressed:text-obsidiana aria-pressed:hover:text-obsidiana">
                {vista === v && <motion.span layoutId="pestana" className="absolute inset-0 rounded-full bg-oro" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                <span className="relative">{t}</span>
                {v === "reservas" && porConfirmar > 0 && <span className={`relative grid min-w-5 place-items-center rounded-full px-1.5 text-xs tabular-nums ${vista === v ? "bg-obsidiana text-oro-claro" : "latido bg-oro text-obsidiana"}`} aria-label={`${porConfirmar} por confirmar`}>{porConfirmar}</span>}
              </button>
            ))}
          </div>
          <div className="ml-auto flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={sonido}
              onClick={() => {
                if (!sonido) {
                  activarAudio();
                  timbrePedido();
                }
                setSonido(!sonido);
              }}
              className={`${boton} ${sonido ? "" : "border-brasa/60 text-brasa"}`}
            >
              {sonido ? <Volume2 size={17} aria-hidden /> : <VolumeX size={17} aria-hidden />}
              <span className="max-sm:sr-only">{sonido ? "Sonido activo" : "Activar sonido"}</span>
            </button>
            <Link href="/panel/qr" className={boton}><QrCode size={17} aria-hidden /> <span className="max-sm:sr-only">QR de mesas</span></Link>
            {vista === "comandas" && (
              <>
                <button type="button" onClick={simular} className={boton}><Zap size={17} aria-hidden /> <span className="max-sm:sr-only">Simular pedido</span></button>
                <Vaciar className={boton} />
              </>
            )}
          </div>
        </div>

        <section aria-label="Avisos de las mesas" aria-live="assertive">
          <AnimatePresence initial={false}>
            {pendientes.length > 0 && (
              <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="flex max-h-[34svh] flex-wrap gap-3 overflow-y-auto px-4 pb-4 pt-1 lg:px-6">
                {pendientes.map((a) => <TarjetaAviso key={a.id} a={a} ahora={ahora} />)}
              </motion.ul>
            )}
          </AnimatePresence>
        </section>
      </header>

      <main className="px-4 lg:px-6">
        <h1 className="sr-only">Panel del bar</h1>
        {vista === "reservas" ? <Calendario /> : <Comandas ahora={ahora} verReservas={() => verVista("reservas")} />}
      </main>
    </div>
  );
}

function Comandas({ ahora, verReservas }: { ahora: number | null; verReservas: () => void }) {
  const { estado, listo } = useBar();
  return (
    <>
        <Indicadores />

        <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="grid gap-4 md:grid-cols-3">
            {COLUMNAS.map((c, i) => {
              const lista = estado.pedidos.filter((p) => !p.cerrado && c.entra(p));
              // Lo que más espera, primero. En entregados, lo último servido
              lista.sort((a, b) => (i === 2 ? b.actualizado - a.actualizado : a.creado - b.creado));
              return (
                <section key={c.titulo} aria-label={c.titulo} className="rounded-3xl bg-carbon/70 p-3">
                  <h2 className="flex items-baseline justify-between px-2 pb-3 pt-1 text-sm font-bold">
                    {c.titulo}
                    <span className={`tabular-nums ${i === 0 && lista.length ? "text-oro-claro" : "text-niebla"}`}>{lista.length}</span>
                  </h2>
                  <ul className="space-y-3">
                    <AnimatePresence mode="popLayout" initial={false}>
                      {lista.map((p) => <Comanda key={p.id} p={p} ahora={ahora} />)}
                    </AnimatePresence>
                  </ul>
                  {listo && !lista.length && <p className="px-2 pb-6 pt-3 text-sm leading-relaxed text-niebla">{c.vacio}</p>}
                </section>
              );
            })}
          </div>
          <Lateral ahora={ahora} verReservas={verReservas} />
        </div>
    </>
  );
}

function TarjetaAviso({ a, ahora }: { a: Aviso; ahora: number | null }) {
  const { hacer } = useBar();
  const Icono = ICONO[a.tipo] ?? BellRing;
  const carbon = a.tipo === "carbon";
  return (
    <motion.li layout initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.92 }} className={`flex items-center gap-4 rounded-2xl py-2 pl-4 pr-2 ${carbon ? "urgente" : "bg-ceniza ring-1 ring-oro/50"}`}>
      <Icono size={24} className={carbon ? "text-brasa" : "text-oro"} aria-hidden />
      <div>
        <p className="text-xl font-extrabold leading-none">Mesa {a.mesa}</p>
        <p className="mt-1 text-sm">
          {AVISO[a.tipo]} <span className="tabular-nums text-hueso/70">{ahora ? reloj(ahora - a.creado) : ""}</span>
        </p>
      </div>
      <button type="button" onClick={() => hacer.atender(a.id)} className="ml-2 min-h-12 rounded-xl bg-hueso px-5 text-sm font-bold text-obsidiana transition-colors hover:bg-oro-claro">
        Atendido
      </button>
    </motion.li>
  );
}

function Indicadores() {
  const { estado } = useBar();
  const { pedidos } = estado;
  const caja = pedidos.reduce((s, p) => s + totalPedido(p), 0);
  const propinas = pedidos.reduce((s, p) => s + p.propina, 0);
  const cachimbas = pedidos
    .filter((p) => p.estado === "entregado")
    .flatMap((p) => p.lineas)
    .filter((l) => l.cat === "shishas" || l.cat === "mezcla")
    .reduce((s, l) => s + l.cantidad, 0);
  const porMesa = new Map<number, number>();
  pedidos.forEach((p) => porMesa.set(p.mesa, (porMesa.get(p.mesa) ?? 0) + totalPedido(p)));
  const top = [...porMesa].sort((a, b) => b[1] - a[1])[0];

  const datos = [
    { t: "Facturación estimada", v: euros(caja), d: pedidos.some((p) => faltaPrecio(p.lineas)) ? `+ lo que no tiene precio: ${PENDIENTE}` : propinas ? `y ${euros(propinas)} de propina` : `${pedidos.length} pedidos` },
    { t: "Cachimbas servidas", v: String(cachimbas), d: `${estado.tiradas.length} tiradas de ruleta` },
    { t: "Mesa más activa", v: top ? `Mesa ${top[0]}` : "Ninguna", d: top ? euros(top[1]) : "Sin pedidos aún" },
  ];
  return (
    <dl className="grid grid-cols-1 divide-linea py-5 sm:grid-cols-3 sm:divide-x">
      {datos.map((x) => (
        <div key={x.t} className="flex items-baseline justify-between gap-3 border-b border-linea py-2 sm:block sm:border-b-0 sm:px-6 sm:py-0 sm:first:pl-0">
          <dt className="text-sm text-niebla">{x.t}</dt>
          <dd className="text-right sm:text-left">
            <span className="titular text-2xl tabular-nums sm:mt-1 sm:block sm:text-4xl">{x.v}</span>
            <span className="ml-2 text-xs text-niebla sm:ml-0">{x.d}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Borra las comandas del turno. Pide un segundo toque porque no se puede deshacer */
function Vaciar({ className }: { className: string }) {
  const { estado, hacer } = useBar();
  const [seguro, setSeguro] = useState(false);
  const hay = estado.pedidos.length > 0;
  useEffect(() => {
    if (!seguro) return;
    const t = setTimeout(() => setSeguro(false), 3500);
    return () => clearTimeout(t);
  }, [seguro]);
  return (
    <button
      type="button"
      onClick={() => {
        if (hay && !seguro) return setSeguro(true);
        hacer.empezarTurno(!hay);
        setSeguro(false);
      }}
      className={`${className} ${seguro ? "!border-brasa !text-brasa" : ""}`}
    >
      <Eraser size={17} aria-hidden /> <span className={seguro ? "" : "max-sm:sr-only"}>{!hay ? "Cargar ejemplos" : seguro ? "Toca otra vez para borrar" : "Vaciar comandas"}</span>
    </button>
  );
}
