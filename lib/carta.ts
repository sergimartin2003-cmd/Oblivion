import { PENDIENTE } from "./pendiente";
import type { CategoriaId, Producto } from "./tipos";

export const CATEGORIAS: { id: CategoriaId; nombre: string; frase: string }[] = [
  { id: "cachimbas", nombre: "Cachimbas", frase: "Elige el tabaco y luego el sabor. Si dudas, para eso está la ruleta." },
  { id: "cocteles", nombre: "Coctelería de autor", frase: PENDIENTE },
  { id: "copas", nombre: "Copas premium", frase: PENDIENTE },
  { id: "botellas", nombre: "Botellas y reservados", frase: PENDIENTE },
  { id: "sin-alcohol", nombre: "Sin alcohol", frase: "Para quien conduce o para quien le apetece." },
  { id: "dulce", nombre: "Dulce", frase: "Gofres, batidos y tarta. Entran solos con la cachimba." },
];

/** Sabores que publica el local */
export const SABORES = [
  "Mezcla del mes",
  "Love 66",
  "Mi Amor",
  "Doble Manzana",
  "Hawai",
  "Menta & Limón",
  "Bananero",
  "Lady Killer",
  "Cítricos Helados",
];

/** pendiente = hueco por rellenar: se ve, pero no se puede elegir */
export const GESTORES: { id: string; desc?: string; pendiente?: boolean }[] = [
  { id: "Kaloud", desc: PENDIENTE },
  { id: "Provost", desc: PENDIENTE },
  { id: PENDIENTE, pendiente: true },
];

/** extra: lo que suma al precio. null = por especificar */
export const LIQUIDOS: { id: string; extra: number | null }[] = [
  { id: "Agua", extra: 0 },
  { id: "Hielo extra", extra: null },
  { id: "Zumo", extra: null },
];

/** Las del cartel de «Shisha y gofre» del local */
export const COBERTURAS = ["Kinder", "Chocolate blanco", "Lotus", "Pistacho", "Caramelo salado"];

const f = (n: string) => `/fotos/${n}.webp`;

/** Hueco de un producto que el bar aún no ha dado. Rellena nombre, desc y precio */
const hueco = (id: string, cat: CategoriaId, resto: Partial<Producto> = {}): Producto => ({ id, cat, nombre: PENDIENTE, desc: null, precio: null, ...resto });

export const CARTA: Producto[] = [
  // Cachimbas y cazoletas: carta publicada por el local (schedulerobl.vercel.app)
  { id: "rubio", cat: "cachimbas", nombre: "Tabaco rubio", precio: 12, intensidad: 1, elegir: "cachimba" },
  { id: "fusion", cat: "cachimbas", nombre: "Fusión", desc: "Rubio y negro mezclados.", precio: 14, intensidad: 2, elegir: "cachimba" },
  { id: "negro", cat: "cachimbas", nombre: "Tabaco negro", precio: 16, intensidad: 3, elegir: "cachimba" },
  // Del cartel que sale en su foto
  { id: "shisha-gofre", cat: "cachimbas", nombre: "Shisha y gofre", desc: "Cachimba y gofre con nata, con la cobertura que quieras.", precio: 16, elegir: "cachimba-gofre", foto: f("shisha-gofre") },
  { id: "vip", cat: "cachimbas", nombre: "VIP barro negro", desc: "Tabaco importado en cazoleta de barro negro.", precio: 22, elegir: "cachimba", agotado: true },
  { id: "caz-rubio", cat: "cachimbas", nombre: "Segunda cazoleta, rubio", desc: "Alarga la sesión sin cambiar de cachimba.", precio: 6, elegir: "cazoleta" },
  { id: "caz-fusion", cat: "cachimbas", nombre: "Segunda cazoleta, fusión", desc: "Alarga la sesión sin cambiar de cachimba.", precio: 7, elegir: "cazoleta" },
  { id: "caz-negro", cat: "cachimbas", nombre: "Segunda cazoleta, negro", desc: "Alarga la sesión sin cambiar de cachimba.", precio: 7, elegir: "cazoleta" },

  // Coctelería: las fotos son del bar; falta todo lo demás
  hueco("coctel-1", "cocteles", { foto: f("amnesia"), detalle: f("duo") }),
  hueco("coctel-2", "cocteles", { foto: f("atardecer"), detalle: f("hielo") }),
  hueco("coctel-3", "cocteles", { foto: f("mojito") }),
  hueco("coctel-4", "cocteles", { foto: f("margarita"), detalle: f("margarita-sal") }),

  // Copas y botellas: falta todo
  ...[1, 2, 3, 4, 5, 6].map((n) => hueco(`copa-${n}`, "copas")),
  ...[1, 2, 3, 4].map((n) => hueco(`botella-${n}`, "botellas")),

  // Sin alcohol: carta publicada por el local
  { id: "mojito-sin", cat: "sin-alcohol", nombre: "Mojito sin alcohol Oblivion", desc: "Lima, menta fresca y soda.", precio: 6 },
  { id: "redbull", cat: "sin-alcohol", nombre: "Red Bull", desc: "Lata de 250 ml, helada.", precio: 3.5 },
  { id: "cola", cat: "sin-alcohol", nombre: "Coca-Cola o Zero", desc: "Botellín de cristal de 200 ml.", precio: 2.5 },
  { id: "agua", cat: "sin-alcohol", nombre: "Agua mineral", desc: "50 cl.", precio: 2 },
  hueco("sin-alcohol-1", "sin-alcohol"),

  // Dulce: salen en las fotos del bar, pero no hay precio publicado
  hueco("batido", "dulce", { nombre: "Batido con nata", foto: f("batido"), detalle: f("batido-macro") }),
  hueco("gofre", "dulce", { nombre: "Gofre con nata", desc: "Con la cobertura que elijas.", elegir: "gofre", foto: f("gofre"), detalle: f("gofre-caramelo") }),
  hueco("tarta", "dulce", { nombre: "Tarta con chocolate", foto: f("tarta") }),
];

export const producto = (id: string) => CARTA.find((p) => p.id === id)!;
