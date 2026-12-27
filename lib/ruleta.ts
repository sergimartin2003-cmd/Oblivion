import { conMarca, MES, producto } from "./carta";
import { saboresDe, saboresPara } from "./menu";
import type { Menu, Mezcla, Producto, Sabor, Vibe } from "./tipos";

export const VIBES: { id: Vibe | "caos"; nombre: string; detalle: string }[] = [
  { id: "dulce", nombre: "Dulce", detalle: "Cremoso, de postre" },
  { id: "frutal", nombre: "Frutal", detalle: "Tropical y jugoso" },
  { id: "fresco", nombre: "Fresco", detalle: "Menta y hielo" },
  { id: "intenso", nombre: "Intenso", detalle: "Cítrico, con carácter" },
  { id: "caos", nombre: "Sorpréndeme", detalle: "Caos total" },
];

export interface Ingrediente {
  /** Id del sabor en la carta */
  id: string;
  /** Con la marca, tal como sale en la comanda */
  nombre: string;
  /** Lo que cabe en el carrete */
  corto: string;
  vibes: Vibe[];
  /** Dulzor, frescor e intensidad, de 0 a 10 */
  d: number;
  f: number;
  i: number;
}

/** Dulzor, frescor e intensidad que da cada tipo de sabor. Es orientativo */
const PESO: Record<Vibe, [number, number, number]> = { dulce: [9, 1, 3], frutal: [7, 3, 3], fresco: [3, 9, 5], intenso: [4, 3, 9] };

function ingrediente(s: Sabor): Ingrediente {
  const p = s.vibes.length ? s.vibes.map((v) => PESO[v]) : [[5, 4, 5]];
  const media = (k: number) => p.reduce((t, v) => t + v[k], 0) / p.length;
  // El espacio invisible deja partir «Mango/maracuyá» en dos líneas
  return { id: s.id, nombre: conMarca(s), corto: s.nombre.replaceAll("/", "/\u200b"), vibes: s.vibes, d: media(0), f: media(1), i: media(2) };
}

export const TITULOS = ["Cuerpo", "Matiz", "Final"];

/**
 * Los tres carretes salen solo de los sabores que quedan en la carta para ese tabaco: la rubia mezcla rubios
 * y la negra, negros. La fusión lleva uno de cada y el tercero puede ser de los dos.
 * La shisha del mes entra cuando el bar le pone nombre: «Shisha del mes» a secas no es un sabor.
 */
export function carretesDe(m: Menu, tabaco: Producto["tabaco"]): Ingrediente[][] {
  const carrete = (l: Sabor[]) => l.filter((s) => s.id !== MES || s.nombre !== producto(MES).nombre).map(ingrediente);
  const todos = carrete(saboresPara(m, tabaco));
  if (tabaco !== "fusion") return [todos, todos, todos];
  return [carrete(saboresDe(m, "rubio")), carrete(saboresDe(m, "negro")), todos];
}

/** Dos mentas de marcas distintas son el mismo sabor: no se juntan en una mezcla */
const clave = (g: Ingrediente) => g.corto.toLowerCase();

/** ¿Quedan sabores para mezclar tres distintos? */
export const sePuedeGirar = (c: Ingrediente[][]) => c.every((l) => l.length > 0) && new Set(c.flat().map(clave)).size >= 3;

/** Ingredientes que encajan con lo que ha elegido el cliente. Sin elección = todos */
export function filtrar(lista: readonly Ingrediente[], vibes: ReadonlySet<Vibe>): Ingrediente[] {
  const r = lista.filter((g) => g.vibes.some((v) => vibes.has(v)));
  return vibes.size && r.length ? r : [...lista];
}

export const alAzar = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)];

/** Los que ya han salido. No se repite ninguno hasta que han pasado todos los que encajan */
const salidos = new Set<string>();
function siguiente(lista: Ingrediente[]): Ingrediente {
  let quedan = lista.filter((g) => !salidos.has(g.nombre));
  if (!quedan.length) {
    lista.forEach((g) => salidos.delete(g.nombre));
    quedan = lista;
  }
  const g = alAzar(quedan);
  salidos.add(g.nombre);
  return g;
}

/** Tres sabores distintos. Si con ese gusto no hay bastantes, completa con cualquiera de los que quedan */
export function sortear(carretes: Ingrediente[][], vibes: ReadonlySet<Vibe>): Ingrediente[] {
  const van: Ingrediente[] = [];
  const sacar = (lista: Ingrediente[], fuera: string[] = []) => {
    const libres = lista.filter((g) => ![...van.map(clave), ...fuera].includes(clave(g)));
    const encajan = libres.filter((g) => g.vibes.some((v) => vibes.has(v)));
    van.push(siguiente(encajan.length ? encajan : libres));
  };
  // Si al segundo carrete solo le queda uno, el primero no se lo puede quitar
  sacar(carretes[0], new Set(carretes[1].map(clave)).size === 1 ? [clave(carretes[1][0])] : []);
  sacar(carretes[1]);
  sacar(carretes[2]);
  return van;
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
  const { dulzor, frescor, intensidad } = perfil([b, t, f]);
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

/** Perfil de sabor de 0 a 100. El primero pesa más que el último */
export function perfil([b, t, f]: Ingrediente[]) {
  const tope = (n: number) => Math.round(Math.min(100, Math.max(6, n)));
  return {
    dulzor: tope((b.d * 0.4 + t.d * 0.35 + f.d * 0.25) * 10),
    frescor: tope((b.f * 0.4 + t.f * 0.35 + f.f * 0.25) * 10),
    intensidad: tope((b.i * 0.4 + t.i * 0.35 + f.i * 0.25) * 8),
  };
}
