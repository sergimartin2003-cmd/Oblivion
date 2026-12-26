"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { LOCAL } from "@/lib/local";
import { totalLineas, uid } from "@/lib/formato";
import { ponerAlDia } from "@/lib/menu";
import type { Linea, Pedido, Producto } from "@/lib/tipos";
import { useBar } from "./BarProvider";
import { useMenu } from "./MenuProvider";

const CLAVE = "oblivion:cliente:v3";

/** Lo que se va a pedir. Con sabor si lo ha tocado en la lista de la carta */
export interface Eleccion {
  producto: Producto;
  sabor?: string;
}

interface Valor {
  mesa: number | null;
  /** Ha confirmado la mesa y que todos son mayores de edad. Entrar por el QR no basta */
  confirmada: boolean;
  lineas: Linea[];
  unidades: number;
  subtotal: number;
  misPedidos: Pedido[];
  carrito: boolean;
  selector: boolean;
  aviso: string | null;
  /** Ficha abierta para elegir sabor y demás */
  eleccion: Eleccion | null;
  elegir: (e: Eleccion | null) => void;
  /** Ya se le ha preguntado por el cambio de cazoleta: no se vuelve a preguntar */
  cazoletaVista: boolean;
  verCazoleta: () => void;
  abrirCarrito: (v: boolean) => void;
  /** Pide la mesa y, cuando la confirma, ejecuta lo que estaba pendiente */
  pedirMesa: (despues?: (mesa: number) => void) => void;
  cerrarSelector: () => void;
  confirmarMesa: (n: number) => void;
  anadir: (l: Omit<Linea, "id" | "cantidad" | "nota"> & { nota?: string }) => void;
  cantidad: (id: string, n: number) => void;
  anotar: (id: string, nota: string) => void;
  vaciar: () => void;
  decir: (t: string) => void;
}

const Ctx = createContext<Valor | null>(null);
const firma = (l: Pick<Linea, "productoId" | "nombre" | "opciones">) => [l.productoId, l.nombre, ...l.opciones].join("|");

export function ClienteProvider({ children }: { children: ReactNode }) {
  const { estado } = useBar();
  const [mesa, setMesa] = useState<number | null>(null);
  const [confirmada, setConfirmada] = useState(false);
  const [guardadas, setLineas] = useState<Linea[]>([]);
  // Si el bar cambia un precio o se agota algo, el pedido que está a medias se entera
  const { menu } = useMenu();
  const lineas = useMemo(() => guardadas.map((l) => ponerAlDia(l, menu)), [guardadas, menu]);
  const [eleccion, elegir] = useState<Eleccion | null>(null);
  const [cazoletaVista, setCazoletaVista] = useState(false);
  const [carrito, setCarrito] = useState(false);
  const [selector, setSelector] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [cargado, setCargado] = useState(false);
  const pendiente = useRef<((m: number) => void) | null>(null);
  const reloj = useRef<ReturnType<typeof setTimeout> | null>(null);

  // sessionStorage: cada pestaña es un cliente distinto, así se prueban varias mesas a la vez
  useEffect(() => {
    let guardado: { mesa: number | null; confirmada: boolean; lineas: Linea[]; cazoletaVista?: boolean } = { mesa: null, confirmada: false, lineas: [] };
    try {
      guardado = { ...guardado, ...JSON.parse(sessionStorage.getItem(CLAVE) ?? "{}") };
    } catch {
      /* sin sesión previa */
    }
    const q = Number(new URLSearchParams(window.location.search).get("mesa"));
    const deUrl = Number.isInteger(q) && q >= 1 && q <= LOCAL.mesas ? q : null;
    setMesa(deUrl ?? guardado.mesa);
    setConfirmada(guardado.confirmada && (!deUrl || deUrl === guardado.mesa));
    setLineas(guardado.lineas);
    setCazoletaVista(!!guardado.cazoletaVista);
    setCargado(true);
  }, []);

  useEffect(() => {
    if (!cargado) return;
    try {
      sessionStorage.setItem(CLAVE, JSON.stringify({ mesa, confirmada, lineas: guardadas, cazoletaVista }));
    } catch {
      /* modo privado */
    }
  }, [mesa, confirmada, guardadas, cazoletaVista, cargado]);

  const decir = useCallback((t: string) => {
    setAviso(t);
    if (reloj.current) clearTimeout(reloj.current);
    reloj.current = setTimeout(() => setAviso(null), 2600);
  }, []);

  const valor = useMemo<Valor>(
    () => ({
      mesa,
      confirmada,
      lineas,
      carrito,
      selector,
      aviso,
      eleccion,
      elegir,
      cazoletaVista,
      verCazoleta: () => setCazoletaVista(true),
      decir,
      unidades: lineas.reduce((s, l) => s + l.cantidad, 0),
      subtotal: totalLineas(lineas),
      misPedidos: mesa ? estado.pedidos.filter((p) => p.mesa === mesa && !p.cerrado) : [],
      abrirCarrito: setCarrito,
      pedirMesa: (despues) => {
        pendiente.current = despues ?? null;
        setSelector(true);
      },
      cerrarSelector: () => {
        pendiente.current = null;
        setSelector(false);
      },
      confirmarMesa: (n) => {
        setMesa(n);
        setConfirmada(true);
        setSelector(false);
        const f = pendiente.current;
        pendiente.current = null;
        f?.(n);
      },
      anadir: (l) => {
        setLineas((prev) => {
          const igual = prev.find((x) => firma(x) === firma(l) && x.nota === (l.nota ?? ""));
          return igual
            ? prev.map((x) => (x === igual ? { ...x, cantidad: x.cantidad + 1 } : x))
            : [...prev, { ...l, id: uid(), cantidad: 1, nota: l.nota ?? "" }];
        });
        decir(`${l.nombre}, en tu pedido`);
      },
      cantidad: (id, n) =>
        setLineas((prev) => (n < 1 ? prev.filter((x) => x.id !== id) : prev.map((x) => (x.id === id ? { ...x, cantidad: Math.min(n, 20) } : x)))),
      anotar: (id, nota) => setLineas((prev) => prev.map((x) => (x.id === id ? { ...x, nota } : x))),
      vaciar: () => setLineas([]),
    }),
    [mesa, confirmada, lineas, carrito, selector, aviso, eleccion, cazoletaVista, estado.pedidos, decir],
  );
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useCliente() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCliente necesita <ClienteProvider>");
  return v;
}
