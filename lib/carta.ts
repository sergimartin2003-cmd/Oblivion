import { PENDIENTE } from "./pendiente";
import type { CategoriaId, Producto } from "./tipos";

/** Copiada de la carta que publica el local en schedulerobl.vercel.app */
export const CATEGORIAS: { id: CategoriaId | "todo"; nombre: string; frase: string }[] = [
  { id: "todo", nombre: "Toda la carta", frase: "Todo lo que puedes pedir desde la mesa." },
  { id: "mezcla", nombre: "Mezcla del mes", frase: "La que prepara Oblivion este mes." },
  { id: "shishas", nombre: "Shishas", frase: "Elige el tabaco y luego el sabor. Si dudas, para eso está la ruleta." },
  { id: "cazoletas", nombre: "Cazoletas y extras", frase: "Para alargar la sesión sin cambiar de shisha." },
  { id: "bebidas", nombre: "Bebidas y cócteles", frase: "Para acompañar el humo." },
];

/** Sabores que publica el local en su web. Son los de fusión, negro y VIP */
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

/**
 * Tabaco rubio por marcas, copiado de la lista del local (26-12-2026).
 * Los nombres van como los escribe el bar; solo se han puesto las tildes.
 */
export const RUBIO: { marca: string; sabores: string[] }[] = [
  { marca: "Holster", sabores: ["Arándanos", "Ice kacktus", "Frutas del bosque", "Kiwi", "Ácido"] },
  { marca: "Taboo", sabores: ["Menta", "Vainilla menta"] },
  { marca: "Alfakher", sabores: ["Base fría", "Base cremosa", "Doble manzana"] },
  { marca: "Shishakartel", sabores: ["Mango/maracuyá y frío"] },
  { marca: "Serbetli", sabores: ["Varias frutas, manzana pera"] },
  { marca: "Privilage", sabores: ["Pera", "Melón"] },
  { marca: "Revoshi", sabores: ["Fresa", "Fresa plátano", "Limón", "Melocotón"] },
  { marca: "Hookain", sabores: ["Tarta de queso", "Coco", "Pistacho", "Lemenciaga", "Green lean", "Algodón azúcar"] },
  { marca: "Dumanji", sabores: ["Menta", "Frutos Rojos", "Leche"] },
  { marca: "Nameless", sabores: ["Uva menta", "Menta limón", "Fruta del dragón"] },
  { marca: "Adalya", sabores: ["Moon Dream", "Hawaii", "Lady killer", "Blue Iss", "Blue Yellow", "Manko Tanko Iss"] },
  { marca: "Dozaj", sabores: ["Melón dulce"] },
  { marca: "Forever Gold", sabores: ["Monster", "Pynkman"] },
  { marca: "Mr Shisha", sabores: ["Chocolate caramelo"] },
  { marca: "Overdooz", sabores: ["Piña"] },
  // Los de SABORES que no están ya arriba con su marca
  { marca: "", sabores: ["Mezcla del mes", "Love 66", "Mi Amor", "Bananero", "Cítricos Helados"] },
];

/** Cómo se llama en la comanda. Con la marca, porque hay dos mentas distintas */
export const conMarca = (sabor: string, marca: string) => (marca ? `${sabor} (${marca})` : sabor);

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

export const CARTA: Producto[] = [
  // El local la anuncia sin precio
  { id: "mezcla-mes", cat: "mezcla", nombre: "Mezcla del mes", desc: "Creada por Oblivion Lounge.", precio: null },

  { id: "rubio", cat: "shishas", nombre: "Shisha tabaco rubio", precio: 12, intensidad: 1, elegir: "cachimba", rubio: true },
  { id: "fusion", cat: "shishas", nombre: "Shisha tabaco fusión", desc: "Tabaco rubio y negro mezclados.", precio: 14, intensidad: 2, elegir: "cachimba" },
  { id: "negro", cat: "shishas", nombre: "Shisha tabaco negro", precio: 16, intensidad: 3, elegir: "cachimba" },
  { id: "vip", cat: "shishas", nombre: "Shisha cazoleta VIP barro negro", desc: "Tabaco premium importado, a elegir, en cazoleta de barro negro.", precio: 22, elegir: "cachimba", agotado: true },

  { id: "caz-rubio", cat: "cazoletas", nombre: "Cazoleta rubio", desc: "Segunda cazoleta para alargar la sesión.", precio: 6, elegir: "cazoleta", rubio: true },
  { id: "caz-negro", cat: "cazoletas", nombre: "Cazoleta negro", desc: "Segunda cazoleta para alargar la sesión.", precio: 7, elegir: "cazoleta" },
  { id: "caz-fusion", cat: "cazoletas", nombre: "Cazoleta fusión", desc: "Segunda cazoleta para alargar la sesión.", precio: 7, elegir: "cazoleta" },

  { id: "agua", cat: "bebidas", nombre: "Agua mineral 50 cl", desc: "De manantial, embotellada.", precio: 2 },
  { id: "cola", cat: "bebidas", nombre: "Coca-Cola Original o Zero", desc: "Botellín de cristal de 200 ml.", precio: 2.5, elegir: "variante", variantes: ["Original", "Zero"] },
  { id: "redbull", cat: "bebidas", nombre: "Red Bull Energy Drink", desc: "Lata de 250 ml, helada.", precio: 3.5 },
  { id: "mojito-sin", cat: "bebidas", nombre: "Mojito sin alcohol Oblivion", desc: "Cóctel de lima, menta fresca y soda.", precio: 6 },
];

export const producto = (id: string) => CARTA.find((p) => p.id === id)!;
