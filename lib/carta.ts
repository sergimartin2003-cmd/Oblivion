import { PENDIENTE } from "./pendiente";
import type { Producto, Sabor, Tabaco, Vibe } from "./tipos";

/**
 * Carta de partida. Lo que se cambia desde /admin se guarda aparte y manda sobre esto (lib/menu.ts),
 * así que para el día a día no hace falta tocar este archivo.
 */

export type Vista = "todo" | "shishas" | "sabores" | "bebidas" | "comida";
export const VISTAS: { id: Vista; nombre: string; frase: string }[] = [
  { id: "todo", nombre: "Toda la carta", frase: "Todo lo que puedes pedir desde la mesa." },
  { id: "shishas", nombre: "Shishas", frase: "Elige rubia o negra y luego el sabor. Si dudas, para eso está la ruleta." },
  { id: "sabores", nombre: "Sabores", frase: "Todos los que hay ahora mismo, separados por tabaco." },
  { id: "bebidas", nombre: "Bebidas", frase: "Cócteles, cubatas, botellas, batidos y refrescos." },
  { id: "comida", nombre: "Comida", frase: "Para merendar sin levantarte del sofá." },
];

const idDe = (...partes: string[]) =>
  partes.filter(Boolean).join(" ").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");

const s = (tabaco: Tabaco, marca: string, sabores: [string, ...Vibe[]][]): Sabor[] =>
  sabores.map(([nombre, ...vibes]) => ({ id: idDe(tabaco, marca, nombre), nombre, marca, tabaco, vibes }));


/**
 * Las dos listas por marcas de la carta del local (etersystem.es/carta/oblivionlounge, 26-12-2026), con los
 * nombres como los escribe el bar. Solo se han puesto las tildes.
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
  ...s("negro", "Dozaj Black", [["Cia"], ["Rgasm"], ["Prime"], ["SOS"]]),
  ...s("negro", "Revoshi Black", [["Limón", "intenso"], ["Menta", "fresco"], ["Vainilla", "dulce"], ["Cereza y frutas del bosque", "frutal"], ["Melocotón especiado", "frutal", "intenso"]]),
  ...s("negro", "Darkiside", [["Plátano", "dulce", "frutal"], ["Manzana Verde", "frutal"], ["Frambuesa", "frutal"], ["Coca Cola", "dulce"], ["Frío", "fresco"]]),
  ...s("negro", "Musthave", [["Pistacho", "dulce"], ["Pistacho con Frambuesa", "dulce", "frutal"], ["Arroz con leche", "dulce"]]),
  ...s("negro", "Starbuzz Vintage", [["Tiramisú", "dulce"], ["Té indio", "intenso"], ["Fruta de la pasión", "frutal"], ["Lima", "fresco", "intenso"]]),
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

/** Con qué se mezclan los cubatas. Si quiere otro refresco, lo escribe */
export const MEZCLAS = ["Coca-Cola", "Coca-Cola Zero", "Solo"];

/**
 * Cómo se ordenan las bebidas. Los que van en fichas son listas de nombres sin más explicación:
 * así caben muchos sin alargar la carta
 */
export const FAMILIAS: { nombre: string; ayuda?: string; fichas?: boolean; /** Se sirven con refresco */ mezclar?: boolean; grupos: string[] }[] = [
  { nombre: "Cócteles", grupos: ["Cócteles"] },
  { nombre: "Cubatas", ayuda: "Toca uno y dinos con qué lo quieres.", fichas: true, mezclar: true, grupos: ["Ron", "Whisky", "Vodka", "Ginebra"] },
  { nombre: "Botellas", grupos: ["Botellas"] },
  { nombre: "Smoothies", fichas: true, grupos: ["Smoothies"] },
  { nombre: "Batidos", fichas: true, grupos: ["Batidos"] },
  { nombre: "Refrescos y cervezas", grupos: ["Refrescos y cervezas"] },
];
export const GRUPOS = FAMILIAS.flatMap((f) => f.grupos);
export const esCubata = (grupo?: string) => !!grupo && FAMILIAS.some((f) => f.mezclar && f.grupos.includes(grupo));

/** La shisha del mes también se puede elegir como sabor, por eso su id sale en los dos sitios */
export const MES = "mezcla-mes";

const FRUTAS = ["Clásico", "Maracuyá", "Mango", "Fresa", "Frutos rojos"];
const DULCES = ["Chocolate blanco", "Lotus", "Kinder Bueno", "Caramelo salado", "Pistacho"];
type Bebida = Omit<Producto, "cat" | "grupo">;
const b = (grupo: string, bebidas: Bebida[]): Producto[] => bebidas.map((x) => ({ ...x, cat: "bebidas", grupo }));
const lista = (...l: [string, number][]): Bebida[] => l.map(([nombre, precio]) => ({ id: idDe(nombre), nombre, precio }));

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

  // Bebidas y comida: la carta del local en etersystem.es/carta/oblivionlounge (26-12-2026)
  ...b("Cócteles", [
    { id: "noche-chocolate", nombre: "Noche de chocolate", desc: "Chocolate, licor de naranja y zumo de naranja.", precio: 9, nuevo: true },
    { id: "licor-blanco", nombre: "Licor Blanco", desc: "Chocolate blanco, Licor 43, nata y lima.", precio: 9, nuevo: true },
    { id: "porn-star", nombre: "Porn Star", desc: "Puedes acompañarlo de un chupito de champagne.", precio: 10, anadido: "Con chupito de champagne", nuevo: true },
    { id: "mojito", nombre: "Mojito", precio: 9, variantes: [...FRUTAS, "43 Lima", "Coco"] },
    { id: "daiquiri", nombre: "Daiquiri", precio: 9, variantes: FRUTAS },
    { id: "caipirinha", nombre: "Caipirinha", precio: 9, variantes: FRUTAS },
    { id: "san-francisco", nombre: "San Francisco", precio: 9 },
    { id: "caipiroska", nombre: "Caipiroska", precio: 9, variantes: FRUTAS },
    { id: "margarita", nombre: "Margarita", precio: 9, variantes: FRUTAS },
    { id: "sex-on-the-beach", nombre: "Sex on the Beach", precio: 9 },
    { id: "pina-colada", nombre: "Piña Colada", precio: 9, variantes: ["Con alcohol", "Sin alcohol"] },
    // Este sale en su web de reservas (schedulerobl.vercel.app), no en la carta
    { id: "mojito-sin", nombre: "Mojito sin alcohol Oblivion", desc: "Cóctel de lima, menta fresca y soda.", precio: 6 },
  ]),
  ...b("Ron", lista(["Havana 7", 8], ["Brugal", 8], ["Brugal Añejo", 8], ["Barceló", 8], ["Matusalén", 8], ["Cacique", 7.5])),
  ...b("Whisky", [
    ...lista(["Red Label", 8], ["Black Label", 8.5], ["Double Black Label", 8.5], ["Ballantines", 6], ["Chivas", 8]),
    { id: "jack-daniels", nombre: "Jack Daniels", precio: 8, variantes: ["Manzana", "Miel", "Fire"] },
  ]),
  ...b("Vodka", lista(["Absolut", 8], ["Belvedere", 10], ["Ciroc", 10])),
  ...b("Ginebra", lista(["Puerto de Indias", 8], ["Seagrams", 8], ["Nordés", 8], ["Hendricks", 8], ["Brockmans", 8], ["Beefeater", 7.5], ["Bombay", 8], ["Bulldog", 8], ["Tanqueray", 5])),
  ...b("Botellas", [
    { id: "botella-basica", nombre: "Botella básica", precio: 70, variantes: ["Barceló", "Ballantines", "Puerto de Indias", "Brugal"], otra: "Otra" },
    { id: "botella-premium", nombre: "Botella premium", precio: 90, variantes: ["Ciroc", "Belvedere", "Jack Daniel’s"], otra: "Otra" },
  ]),
  ...b("Smoothies", lista(["Smoothie maracuyá", 5], ["Smoothie mango", 5], ["Smoothie fresa", 5], ["Smoothie piña coco", 5])),
  ...b("Batidos", lista(["Batido Lotus", 6], ["Batido pistacho", 6], ["Batido caramelo salado", 6], ["Batido Kinder Bueno", 6], ["Batido fresa", 6], ["Batido Oreo", 6], ["Batido chocolate blanco", 6])),
  ...b("Refrescos y cervezas", [
    { id: "limonada", nombre: "Limonada", precio: 4.5, variantes: ["Mango", "Fresa", "Maracuyá", "Frutos rojos", "Coco"], anadido: "Con toque picante" },
    // El bar no dice qué refrescos ni qué zumos tiene: se puede escribir. Las Coca-Colas salen en su web de reservas
    { id: "refresco", nombre: "Refresco", precio: 2.7, variantes: ["Coca-Cola", "Coca-Cola Zero"], otra: "Otro" },
    { id: "agua", nombre: "Agua mineral 50 cl", precio: 2 },
    { id: "te-frio", nombre: "Té frío", precio: 4, variantes: ["Frambuesa", "Flor de saúco", "Mango", "Verde", "Chai"] },
    { id: "zumo", nombre: "Zumo", precio: 3, otra: "De qué lo quieres" },
    { id: "estrella-galicia", nombre: "Estrella Galicia", precio: 2.7 },
    { id: "voll-damm", nombre: "Voll Damm", precio: 2.5, agotado: true },
    { id: "desperados", nombre: "Desperados", precio: 3.5 },
    { id: "corona", nombre: "Corona", precio: 3.5 },
    { id: "monster", nombre: "Monster", precio: 3, variantes: ["Mango loco", "Verde clásico", "Blanco Zero", "Azul Zero"] },
    { id: "redbull", nombre: "Red Bull", precio: 3 },
    { id: "salitos", nombre: "Salitos", precio: 4, variantes: ["Azul", "Rojo"] },
  ]),

  { id: "tarta", cat: "comida", nombre: "Tarta de queso", precio: 5.5, variantes: DULCES },
  { id: "gofre", cat: "comida", nombre: "Gofre", precio: 5.5, variantes: DULCES },
];

export const NOMBRE_CAZOLETA = "Cambio de cazoleta";

export const producto = (id: string) => CARTA.find((p) => p.id === id)!;
