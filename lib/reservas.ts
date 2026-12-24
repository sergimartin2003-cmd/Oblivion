import { DURACION_RESERVA, horarioDe } from "./local";
import { SOFAS } from "./sofas";
import type { EstadoReserva, Reserva } from "./tipos";

export const fechaISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Mediodía local: sumar días nunca salta por el cambio de hora */
export const aFecha = (iso: string) => {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(a, m - 1, d, 12);
};

export const sumarDias = (iso: string, n: number) => {
  const d = aFecha(iso);
  d.setDate(d.getDate() + n);
  return fechaISO(d);
};

/** Lunes de la semana de esa fecha */
export const lunesDe = (iso: string) => sumarDias(iso, -((aFecha(iso).getDay() + 6) % 7));

export const textoFecha = (iso: string, o: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" }) =>
  aFecha(iso).toLocaleDateString("es-ES", o);

/** Hasta las 6 de la mañana sigue siendo la noche anterior */
export const nocheDe = (t: number) => fechaISO(new Date(t - 6 * 3600_000));

/** Minutos transcurridos dentro de esa noche, en la misma escala que Reserva.inicio */
export const minutosDe = (t: number, noche: string) => {
  const cero = aFecha(noche);
  cero.setHours(0, 0, 0, 0);
  return (t - cero.getTime()) / 60_000;
};

/** Las que ocupan sitio en el plano */
const OCUPAN: EstadoReserva[] = ["pendiente", "confirmada", "sentada", "bloqueo"];
export const ocupa = (r: Reserva) => OCUPAN.includes(r.estado);

type Hueco = Pick<Reserva, "sofa" | "fecha" | "inicio" | "duracion">;

/** La reserva con la que choca ese hueco, si la hay */
export const choque = (lista: Reserva[], h: Hueco, menos?: string) =>
  lista.find(
    (r) =>
      r.id !== menos &&
      r.sofa === h.sofa &&
      r.fecha === h.fecha &&
      ocupa(r) &&
      r.inicio < h.inicio + h.duracion &&
      h.inicio < r.inicio + r.duracion,
  );

/** Horas de entrada posibles, cada media hora y con al menos hora y media por delante */
export function entradas(fecha: string, ahora?: number): number[] {
  const h = horarioDe(fecha);
  if (!h) return [];
  const desde = ahora ? minutosDe(ahora, fecha) : -Infinity;
  const salida: number[] = [];
  for (let t = h.abre; t <= h.cierra - 90; t += 30) if (t > desde) salida.push(t);
  return salida;
}

/** Una reserva no puede pasar del cierre */
export const duracionEn = (fecha: string, inicio: number, quiere = DURACION_RESERVA) => {
  const h = horarioDe(fecha);
  return h ? Math.max(30, Math.min(quiere, h.cierra - inicio)) : quiere;
};

/** Porcentaje de horas de sofá reservadas esa noche */
export function ocupacion(lista: Reserva[], fecha: string) {
  const h = horarioDe(fecha);
  if (!h) return 0;
  const min = lista.filter((r) => r.fecha === fecha && ocupa(r)).reduce((s, r) => s + r.duracion, 0);
  return Math.min(100, Math.round((min / ((h.cierra - h.abre) * SOFAS.length)) * 100));
}

export const ESTADOS: Record<EstadoReserva, { texto: string; color: string; bloque: string }> = {
  pendiente: { texto: "Pendiente", color: "text-oro-claro", bloque: "border-dashed border-oro bg-oro/15 text-oro-claro" },
  confirmada: { texto: "Confirmada", color: "text-led", bloque: "border-led/70 bg-led/20 text-hueso" },
  sentada: { texto: "En el sofá", color: "text-hueso", bloque: "border-oro bg-oro text-obsidiana" },
  terminada: { texto: "Terminada", color: "text-niebla", bloque: "border-linea bg-ceniza text-niebla" },
  ausente: { texto: "No vino", color: "text-brasa", bloque: "border-brasa/50 bg-brasa/10 text-brasa" },
  cancelada: { texto: "Cancelada", color: "text-niebla", bloque: "border-linea bg-transparent text-niebla line-through" },
  bloqueo: { texto: "Bloqueado", color: "text-niebla", bloque: "border-linea text-niebla bg-[repeating-linear-gradient(135deg,var(--color-ceniza)_0_7px,var(--color-carbon)_7px_14px)]" },
};

/** Enlace de WhatsApp con el mensaje ya escrito. Añade el 34 si el número no trae prefijo */
export function whatsapp(telefono: string, mensaje: string) {
  const n = telefono.replace(/[^\d+]/g, "").replace(/^00/, "+");
  return `https://wa.me/${n.startsWith("+") ? n.slice(1) : `34${n}`}?text=${encodeURIComponent(mensaje)}`;
}
