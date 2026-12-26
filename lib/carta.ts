import { PENDIENTE } from "./pendiente";
import type { CategoriaId, Producto, Sabor, Tabaco, Vibe } from "./tipos";

/**
 * Carta de partida. Lo que se cambia desde /admin se guarda aparte y manda sobre esto (lib/menu.ts),
 * así que para el día a día no hace falta tocar este archivo.
 */

export type Vista = "todo" | "shishas" | "sabores" | "bebidas" | "comida";
export const VISTAS: { id: Vista; nombre: string; frase: string }[] = [
  { id: "todo", nombre: "Toda la carta", frase: "Todo lo que puedes pedir desde la mesa." },
  { id: "shishas", nombre: "Shishas", frase: "Elige rubia o negra y luego el sabor. Si dudas, para eso está la ruleta." },
  { id: "sabores", nombre: "Sabores", frase: "Todos los que hay ahora mismo, separados por tabaco." },
  { id: "bebidas", nombre: "Bebidas", frase: "Para acompañar el humo." },
  { id: "comida", nombre: "Comida", frase: "Para picar sin levantarte del sofá." },
];

const s = (tabaco: Tabaco, marca: string, sabores: [string, ...Vibe[]][]): Sabor[] =>
  sabores.map(([nombre, ...vibes]) => ({ id: idSabor(tabaco, marca, nombre), nombre, marca, tabaco, vibes }));

const idSabor = (...partes: string[]) =>
  partes.filter(Boolean).join(" ").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");

/**
 * Rubio: la lista por marcas que pasó el local (26-12-2026), con los nombres como los escribe el bar, y al final
 * los de su web que no estaban en ella. Negro: los que publica en su web, a falta de su lista propia.
 * Lo que va detrás de cada nombre es cómo es, para el recomendador. Los que no lo dejan claro van sin nada.
 */
export const SABORES: Sabor[] = [
  ...s("rubio", "Holster", [["Arándanos", "frutal"], ["Ice kacktus", "fresco", "frutal"], ["Frutas del bosque", "frutal"], ["Kiwi", "frutal"], ["Ácido", "intenso"]]),
  ...s("rubio", "Taboo", [["Menta", "fresco"], ["Vainilla menta", "dulce", "fresco"]]),
  ...s("rubio", "Alfakher", [["Base fría", "fresco"], ["Base cremosa", "dulce"], ["Doble manzana", "intenso"]]),
  ...s("rubio", "Shishakartel", [["Mango/maracuyá y frío", "frutal", "fresco"]]),
  ...s("rubio", "Serbetli", [["Varias frutas, manzana pera", "frutal"]]),
  ...s("rubio", "Privilage", [["Pera", "frutal"], ["Melón", "frutal"]]),
  ...s("rubio", "Revoshi", [["Fresa", "dulce", "frutal"], ["Fresa plátano", "dulce", "frutal"], ["Limón", "intenso"], ["Melocotón", "frutal"]]),
  ...s("rubio", "Hookain", [["Tarta de queso", "dulce"], ["Coco", "dulce", "frutal"], ["Pistacho", "dulce"], ["Lemenciaga"], ["Green lean"], ["Algodón azúcar", "dulce"]]),
  ...s("rubio", "Dumanji", [["Menta", "fresco"], ["Frutos Rojos", "frutal"], ["Leche", "dulce"]]),
  ...s("rubio", "Nameless", [["Uva menta", "frutal", "fresco"], ["Menta limón", "fresco", "intenso"], ["Fruta del dragón", "frutal"]]),
  ...s("rubio", "Adalya", [["Moon Dream"], ["Hawaii", "frutal"], ["Lady killer", "frutal", "fresco"], ["Blue Iss", "frutal", "fresco"], ["Blue Yellow"], ["Manko Tanko Iss", "frutal", "fresco"]]),
  ...s("rubio", "Dozaj", [["Melón dulce", "dulce", "frutal"]]),
  ...s("rubio", "Forever Gold", [["Monster"], ["Pynkman"]]),
  ...s("rubio", "Mr Shisha", [["Chocolate caramelo", "dulce"]]),
  ...s("rubio", "Overdooz", [["Piña", "frutal"]]),
  ...s("rubio", "", [["Love 66", "frutal", "fresco"], ["Mi Amor", "dulce", "frutal"], ["Bananero", "dulce", "frutal"], ["Cítricos Helados", "fresco", "intenso"]]),
  ...s("negro", "", [
    ["Love 66", "frutal", "fresco"],
    ["Mi Amor", "dulce", "frutal"],
    ["Doble Manzana", "intenso"],
    ["Hawai", "frutal"],
    ["Menta & Limón", "fresco", "intenso"],
    ["Bananero", "dulce", "frutal"],
    ["Lady Killer", "frutal", "fresco"],
    ["Cítricos Helados", "fresco", "intenso"],
  ]),
];

/** Cómo se llama en la comanda. Con la marca, porque hay dos mentas distintas */
export const conMarca = ({ nombre, marca }: Pick<Sabor, "nombre" | "marca">) => (marca ? `${nombre} (${marca})` : nombre);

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

/** La shisha del mes también se puede elegir como sabor, por eso su id sale en los dos sitios */
export const MES = "mezcla-mes";

export const CARTA: Producto[] = [
  // El local la anuncia sin precio
  { id: MES, cat: "mezcla", nombre: "Shisha del mes", desc: "Creada por Oblivion Lounge.", precio: null, tabacos: ["rubio", "negro"], vibes: [] },

  { id: "rubio", cat: "shishas", nombre: "Cachimba rubia", precio: 12, intensidad: 1, elegir: "cachimba", tabaco: "rubio" },
  { id: "fusion", cat: "shishas", nombre: "Cachimba fusión", desc: "Tabaco rubio y negro mezclados.", precio: 14, intensidad: 2, elegir: "cachimba", tabaco: "fusion" },
  { id: "negro", cat: "shishas", nombre: "Cachimba negra", precio: 16, intensidad: 3, elegir: "cachimba", tabaco: "negro" },
  { id: "vip", cat: "shishas", nombre: "Cachimba VIP de barro negro", desc: "Tabaco premium importado, a elegir.", precio: 22, elegir: "cachimba", tabaco: "vip", agotado: true },

  // En la carta salen juntas, como un solo «Cambio de cazoleta»
  { id: "caz-rubio", cat: "cazoletas", nombre: "Cazoleta de rubio", precio: 6, elegir: "cazoleta", tabaco: "rubio" },
  { id: "caz-fusion", cat: "cazoletas", nombre: "Cazoleta de fusión", precio: 7, elegir: "cazoleta", tabaco: "fusion" },
  { id: "caz-negro", cat: "cazoletas", nombre: "Cazoleta de negro", precio: 7, elegir: "cazoleta", tabaco: "negro" },

  { id: "agua", cat: "bebidas", nombre: "Agua mineral 50 cl", desc: "De manantial, embotellada.", precio: 2 },
  { id: "cola", cat: "bebidas", nombre: "Coca-Cola Original o Zero", desc: "Botellín de cristal de 200 ml.", precio: 2.5, elegir: "variante", variantes: ["Original", "Zero"] },
  { id: "redbull", cat: "bebidas", nombre: "Red Bull Energy Drink", desc: "Lata de 250 ml, helada.", precio: 3.5 },
  { id: "mojito-sin", cat: "bebidas", nombre: "Mojito sin alcohol Oblivion", desc: "Cóctel de lima, menta fresca y soda.", precio: 6 },
  // El bar los sirve (salen en sus fotos, su TikTok y sus reseñas), pero no publica cuáles tiene ni a cuánto
  { id: "coctel", cat: "bebidas", nombre: "Cóctel", precio: null },
  { id: "cubata", cat: "bebidas", nombre: "Cubata", precio: null },
  { id: "batido", cat: "bebidas", nombre: "Batido", precio: null },

  { id: "gofre", cat: "comida", nombre: "Gofre", precio: null },
  { id: "tarta", cat: "comida", nombre: "Tarta", precio: null },
  { id: "tapas", cat: "comida", nombre: "Tapas", precio: null },
];

export const NOMBRE_CAZOLETA = "Cambio de cazoleta";

export const producto = (id: string) => CARTA.find((p) => p.id === id)!;

export const CATEGORIAS: Record<CategoriaId, string> = { mezcla: "Shisha del mes", shishas: "Shishas", cazoletas: "Cambio de cazoleta", bebidas: "Bebidas", comida: "Comida" };
