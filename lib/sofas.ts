import { PENDIENTE } from "./pendiente";

/**
 * Plano del local. El número de sofá es el mismo que el de la mesa y el de su QR,
 * así una reserva, un pedido y un aviso de carbón hablan siempre del mismo sitio.
 * Todo es relleno hasta que el bar dé su plano: zonas, sofás, plazas y posición.
 */
export type SalaId = "sala-1" | "sala-2" | "sala-3" | "terraza";

export interface Sala {
  id: SalaId;
  nombre: string;
  detalle: string;
  /** Rectángulo en el plano, de 1000 × 640 */
  caja: [x: number, y: number, ancho: number, alto: number];
  foto: string;
}

export interface Sofa {
  n: number;
  sala: SalaId;
  /** null = por especificar */
  plazas: number | null;
  x: number;
  y: number;
  ancho: number;
  alto: number;
  /** Hacia dónde mira el respaldo */
  respaldo: "arriba" | "abajo" | "redonda";
}

export const PLANO = { ancho: 1000, alto: 640 };

export const SALAS: Sala[] = [
  { id: "sala-1", nombre: "Zona 1", detalle: PENDIENTE, caja: [16, 16, 590, 330], foto: "/fotos/sala.webp" },
  { id: "sala-2", nombre: "Zona 2", detalle: PENDIENTE, caja: [622, 16, 362, 330], foto: "/fotos/shisha-gofre.webp" },
  { id: "sala-3", nombre: "Zona 3", detalle: PENDIENTE, caja: [622, 362, 362, 262], foto: "/fotos/batidos.webp" },
  { id: "terraza", nombre: "Zona 4", detalle: PENDIENTE, caja: [16, 362, 590, 262], foto: "/fotos/trio.webp" },
];

const s = (n: number, sala: SalaId, plazas: number | null, x: number, y: number, ancho: number, alto: number, respaldo: Sofa["respaldo"]): Sofa => ({ n, sala, plazas, x, y, ancho, alto, respaldo });

export const SOFAS: Sofa[] = [
  s(1, "sala-1", null, 40, 62, 164, 92, "arriba"),
  s(2, "sala-1", null, 229, 62, 164, 92, "arriba"),
  s(3, "sala-1", null, 418, 62, 164, 92, "arriba"),
  s(4, "sala-1", null, 40, 230, 164, 92, "abajo"),
  s(5, "sala-1", null, 229, 230, 164, 92, "abajo"),
  s(6, "sala-1", null, 418, 230, 164, 92, "abajo"),
  s(7, "sala-2", null, 646, 62, 148, 92, "arriba"),
  s(8, "sala-2", null, 812, 62, 148, 92, "arriba"),
  s(9, "sala-2", null, 646, 230, 148, 92, "abajo"),
  s(10, "sala-2", null, 812, 230, 148, 92, "abajo"),
  s(11, "sala-3", null, 652, 404, 302, 86, "arriba"),
  s(12, "sala-3", null, 652, 516, 302, 86, "abajo"),
  s(13, "terraza", null, 44, 452, 108, 108, "redonda"),
  s(14, "terraza", null, 183, 452, 108, 108, "redonda"),
  s(15, "terraza", null, 322, 452, 108, 108, "redonda"),
  s(16, "terraza", null, 461, 452, 108, 108, "redonda"),
];

export const sofa = (n: number) => SOFAS.find((x) => x.n === n);
export const sala = (id: SalaId) => SALAS.find((x) => x.id === id)!;
export const nombreSofa = (n: number) => `Sofá ${n}`;
export const textoPlazas = (s: Sofa) => (s.plazas === null ? PENDIENTE : `${s.plazas} plazas`);
