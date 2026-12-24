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
  /** Dulzor, frescor, intensidad, de 0 a 10 */
  d: number;
  f: number;
  i: number;
}

const x = (nombre: string, vibes: Vibe[], d: number, f: number, i: number): Ingrediente => ({ nombre, vibes, d, f, i });

export const BASES: Ingrediente[] = [
  x("Love 66", ["frutal", "fresco"], 7, 6, 4),
  x("Lady Killer", ["frutal", "fresco"], 7, 5, 4),
  x("Mi Amor", ["dulce", "frutal"], 8, 4, 3),
  x("Hawai", ["frutal"], 8, 3, 4),
  x("Bananero", ["dulce", "frutal"], 9, 1, 3),
  x("Doble Manzana", ["intenso"], 5, 2, 9),
  x("Cítricos Helados", ["fresco", "intenso"], 4, 9, 7),
  x("Menta & Limón", ["fresco", "intenso"], 3, 9, 6),
  x("Uva Negra", ["frutal", "intenso"], 7, 3, 7),
  x("Tarta de Limón", ["dulce", "intenso"], 9, 2, 5),
  x("Frutos Rojos", ["frutal", "dulce"], 7, 3, 5),
  x("Sandía", ["frutal", "fresco"], 7, 6, 3),
];

export const TOQUES: Ingrediente[] = [
  x("Maracuyá", ["frutal", "intenso"], 6, 3, 7),
  x("Mango", ["frutal", "dulce"], 8, 2, 4),
  x("Pera", ["frutal", "fresco"], 6, 5, 3),
  x("Galleta Lotus", ["dulce"], 10, 0, 4),
  x("Pistacho", ["dulce"], 8, 0, 5),
  x("Vainilla", ["dulce"], 9, 1, 2),
  x("Coco", ["dulce", "frutal"], 8, 2, 3),
  x("Lima", ["intenso", "fresco"], 2, 6, 8),
  x("Pomelo", ["intenso", "fresco"], 3, 5, 8),
  x("Fresa", ["frutal", "dulce"], 8, 3, 3),
  x("Jengibre", ["intenso"], 2, 3, 10),
  x("Arándano", ["frutal", "fresco"], 7, 5, 4),
];

export const FINALES: Ingrediente[] = [
  x("Extra Hielo", ["fresco"], 2, 10, 5),
  x("Menta Fuerte", ["fresco", "intenso"], 1, 10, 8),
  x("Hierbabuena", ["fresco", "frutal"], 3, 7, 4),
  x("Brisa Suave", ["frutal", "dulce"], 4, 5, 2),
  x("Sin Frío", ["dulce", "frutal", "intenso"], 6, 0, 4),
  x("Golpe Cítrico", ["intenso", "frutal"], 3, 4, 9),
  x("Final Cremoso", ["dulce"], 9, 0, 2),
  x("Eucalipto", ["fresco", "intenso"], 1, 9, 8),
];

export const CARRETES = [
  { id: "base", titulo: "Cuerpo", lista: BASES },
  { id: "toque", titulo: "Matiz", lista: TOQUES },
  { id: "final", titulo: "Final", lista: FINALES },
] as const;

export const TABACOS = [
  { id: "Rubio", precio: 12, fuerza: 0 },
  { id: "Fusión", precio: 14, fuerza: 14 },
  { id: "Negro", precio: 16, fuerza: 28 },
] as const;
export type Tabaco = (typeof TABACOS)[number]["id"];

/** Ingredientes que encajan con lo que ha elegido el cliente. Sin elección = todos */
export function filtrar(lista: readonly Ingrediente[], vibes: ReadonlySet<Vibe>): Ingrediente[] {
  if (!vibes.size) return [...lista];
  const r = lista.filter((g) => g.vibes.some((v) => vibes.has(v)));
  return r.length ? r : [...lista];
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
  const intentos = Array.from({ length: ejes.length ? 3 : 1 }, () => grupos.map((g) => alAzar(g)));
  return intentos.reduce((a, b) => (nota(b) > nota(a) ? b : a));
}

const NOMBRES: Record<Vibe, string[]> = {
  dulce: ["Postre y Olvido", "Perdona, ¿Qué Decías?", "La Segunda Cena", "Dieta Olvidada", "Beso de Portal"],
  frutal: ["Borrón y Humo Nuevo", "Vacaciones sin Billete", "Isla Sin Cobertura", "Modo Avión", "Verano en Diciembre"],
  fresco: ["Amnesia Polar", "Mente en Blanco", "Visto y No Contestado", "Reinicio de Fábrica", "Frío en Pau Claris"],
  intenso: ["Lady Amnesia", "El Lunes No Existe", "Lo Que Pasó en la Sala Tres", "La Penúltima", "Nadie Vio Nada"],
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
