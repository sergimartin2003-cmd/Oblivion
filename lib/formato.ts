import { PENDIENTE } from "./pendiente";
import type { Linea, Pedido, TipoAviso } from "./tipos";

const eur = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });
export const euros = (n: number | null) => (n === null ? PENDIENTE : eur.format(n));

export const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

export const reloj = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
};

export const horaDe = (t: number) =>
  new Date(t).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });

/** Suma solo lo que tiene precio. Mira faltaPrecio() para saber si hay algo más */
export const totalLineas = (l: Linea[]) => l.reduce((s, x) => s + (x.precio ?? 0) * x.cantidad, 0);
export const faltaPrecio = (l: Linea[]) => l.some((x) => x.precio === null);
export const totalPedido = (p: Pedido) => totalLineas(p.lineas);

export const AVISO: Record<TipoAviso, string> = {
  carbon: "Pide carbón",
  camarero: "Llama al camarero",
  "cuenta-tarjeta": "Cuenta con tarjeta",
  "cuenta-efectivo": "Cuenta en efectivo",
};
