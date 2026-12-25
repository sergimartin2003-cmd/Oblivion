import { PENDIENTE } from "./pendiente";
import type { Mezcla } from "./tipos";

export type Vibe = "dulce" | "frutal" | "fresco" | "intenso";

export const VIBES: { id: Vibe | "caos"; nombre: string; detalle: string }[] = [
  { id: "dulce", nombre: "Dulce", detalle: "Cremoso, de postre" },
  { id: "frutal", nombre: "Frutal", detalle: "Tropical y jugoso" },
  { id: "fresco", nombre: "Fresco", detalle: "Menta y hielo" },
  { id: "intenso", nombre: "Intenso", detalle: "Cítrico, con carácter" },
  { id: "caos", nombre: "Sorpréndeme", detalle: "Caos total" },
];

export interface Ingrediente {
  nombre: string;
  vibes: Vibe[];
  /** Dulzor, frescor, intensidad, de 0 a 10. Son estimaciones para sortear: no se enseñan */
  d: number;
  f: number;
  i: number;
}

const x = (nombre: string, vibes: Vibe[], d: number, f: number, i: number): Ingrediente => ({ nombre, vibes, d, f, i });

/** Hueco por rellenar: pasa por los carretes, pero nunca sale premiado */
const HUECO = x(PENDIENTE, [], 0, 0, 0);

/** Los sabores que publica el bar. Son los únicos que se mezclan en la ruleta */
const SABORES_BAR: Ingrediente[] = [
  x("Love 66", ["frutal", "fresco"], 7, 6, 4),
  x("Lady Killer", ["frutal", "fresco"], 7, 5, 4),
  x("Mi Amor", ["dulce", "frutal"], 8, 4, 3),
  x("Hawai", ["frutal"], 8, 3, 4),
  x("Bananero", ["dulce", "frutal"], 9, 1, 3),
  x("Doble Manzana", ["intenso"], 5, 2, 9),
  x("Cítricos Helados", ["fresco", "intenso"], 4, 9, 7),
  x("Menta & Limón", ["fresco", "intenso"], 3, 9, 6),
];

/** La mezcla del mes cambia, así que solo sale con «Sorpréndeme» */
export const BASES: Ingrediente[] = [...SABORES_BAR, x("Mezcla del mes", [], 5, 5, 5)];

/** El mismo catálogo en otro orden: la mezcla siempre junta dos sabores distintos */
export const TOQUES: Ingrediente[] = [4, 6, 2, 7, 0, 5, 3, 1].map((n) => SABORES_BAR[n]);

export const FINALES: Ingrediente[] = [
  x("Extra Hielo", ["fresco"], 2, 10, 5),
  x("Menta Fuerte", ["fresco", "intenso"], 1, 10, 8),
  x("Hierbabuena", ["fresco", "frutal"], 3, 7, 4),
  x("Sin Frío", ["dulce", "frutal", "intenso"], 6, 0, 4),
  HUECO,
];

export const CARRETES = [
  { id: "base", titulo: "Cuerpo", lista: BASES },
  { id: "toque", titulo: "Matiz", lista: TOQUES },
  { id: "final", titulo: "Final", lista: FINALES },
] as const;

/** Precios e intensidad de la carta del local */
export const TABACOS = [
  { id: "Rubio", precio: 12, fuerza: 0, intensidad: "Baja" },
  { id: "Fusión", precio: 14, fuerza: 14, intensidad: "Media" },
  { id: "Negro", precio: 16, fuerza: 28, intensidad: "Alta" },
] as const;
export type Tabaco = (typeof TABACOS)[number]["id"];

/** Ingredientes que encajan con lo que ha elegido el cliente. Sin elección = todos */
export function filtrar(lista: readonly Ingrediente[], vibes: ReadonlySet<Vibe>): Ingrediente[] {
  const reales = lista.filter((g) => g !== HUECO);
  const r = reales.filter((g) => g.vibes.some((v) => vibes.has(v)));
  return vibes.size && r.length ? r : reales;
}

export const alAzar = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)];

const EJE: Partial<Record<Vibe, "dulzor" | "frescor" | "intensidad">> = { dulce: "dulzor", fresco: "frescor", intenso: "intensidad" };

/** Saca tres combinaciones y se queda con la que más se parece a lo que ha pedido el cliente */
export function sortear(vibes: ReadonlySet<Vibe>): Ingrediente[] {
  const grupos = CARRETES.map((c) => filtrar(c.lista, vibes));
  const ejes = [...vibes].flatMap((v) => EJE[v] ?? []);
  const nota = (t: Ingrediente[]) => {
    const p = perfil(t, "Rubio");
    return ejes.reduce((s, e) => s + p[e], 0);
  };
  const intentos = Array.from({ length: ejes.length ? 3 : 1 }, () => {
    const base = alAzar(grupos[0]);
    return [base, alAzar(grupos[1].filter((t) => t !== base)), alAzar(grupos[2])];
  });
  return intentos.reduce((a, b) => (nota(b) > nota(a) ? b : a));
}

const NOMBRES: Record<Vibe, string[]> = {
  dulce: ["Postre y Olvido", "Perdona, ¿Qué Decías?", "La Segunda Cena", "Dieta Olvidada", "Beso de Portal"],
  frutal: ["Borrón y Humo Nuevo", "Vacaciones sin Billete", "Isla Sin Cobertura", "Modo Avión", "Verano en Diciembre"],
  fresco: ["Amnesia Polar", "Mente en Blanco", "Visto y No Contestado", "Reinicio de Fábrica", "Frío en Pau Claris"],
  intenso: ["Lady Amnesia", "El Lunes No Existe", "Lo Que Pasó Anoche", "La Penúltima", "Nadie Vio Nada"],
};

const huella = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};

/** La misma mezcla se llama siempre igual, así el cliente puede volver a pedirla */
export function crearMezcla(b: Ingrediente, t: Ingrediente, f: Ingrediente): Mezcla {
  const { dulzor, frescor, intensidad } = perfil([b, t, f], "Rubio");
  const cubo: Vibe =
    frescor >= dulzor && frescor >= intensidad
      ? "fresco"
      : intensidad >= dulzor
        ? "intenso"
        : b.vibes.includes("frutal") && !t.vibes.every((v) => v === "dulce")
          ? "frutal"
          : "dulce";
  const n = NOMBRES[cubo];
  return {
    nombre: n[huella(b.nombre + t.nombre + f.nombre) % n.length],
    base: b.nombre,
    toque: t.nombre,
    final: f.nombre,
  };
}

/** Perfil de sabor de 0 a 100. El final manda en el frescor; el tabaco suma intensidad */
export function perfil([b, t, f]: Ingrediente[], tabaco: Tabaco) {
  const fuerza = TABACOS.find((k) => k.id === tabaco)!.fuerza;
  const tope = (n: number) => Math.round(Math.min(100, Math.max(6, n)));
  return {
    dulzor: tope((b.d * 0.5 + t.d * 0.35 + f.d * 0.15) * 10),
    frescor: tope((b.f * 0.3 + t.f * 0.15 + f.f * 0.55) * 10),
    intensidad: tope((b.i * 0.45 + t.i * 0.3 + f.i * 0.25) * 8 + fuerza),
  };
}
