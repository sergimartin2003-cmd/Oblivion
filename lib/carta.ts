import type { CategoriaId, Producto } from "./tipos";

export const CATEGORIAS: { id: CategoriaId; nombre: string; frase: string }[] = [
  { id: "cachimbas", nombre: "Cachimbas", frase: "Elige la carga del tabaco y luego el sabor. Si dudas, para eso está la ruleta." },
  { id: "cocteles", nombre: "Coctelería de autor", frase: "Servidos en vaso tallado y con mucho hielo." },
  { id: "copas", nombre: "Copas premium", frase: "Con refresco incluido. Dinos en la nota si lo quieres sin hielo." },
  { id: "botellas", nombre: "Botellas y reservados", frase: "Llegan a la mesa con hielo, vasos y ocho refrescos." },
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

export const GESTORES = [
  { id: "Kaloud", desc: "Calor parejo y sesión larga" },
  { id: "Provost", desc: "Más humo desde el principio" },
  { id: "Aluminio", desc: "Lo de toda la vida" },
];

export const LIQUIDOS = [
  { id: "Agua", extra: 0 },
  { id: "Hielo extra", extra: 0 },
  { id: "Zumo", extra: 2 },
];

export const COBERTURAS = ["Kinder", "Chocolate blanco", "Lotus", "Pistacho", "Caramelo salado"];

const f = (n: string) => `/fotos/${n}.webp`;

export const CARTA: Producto[] = [
  // Cachimbas: nombres y precios publicados por el local
  { id: "rubio", cat: "cachimbas", nombre: "Tabaco rubio", desc: "Suave y aromática. La de empezar la noche.", precio: 12, intensidad: 1, elegir: "cachimba", real: true },
  { id: "fusion", cat: "cachimbas", nombre: "Fusión", desc: "Rubio y negro mezclados. Cuerpo sin marear.", precio: 14, intensidad: 2, elegir: "cachimba", real: true },
  { id: "negro", cat: "cachimbas", nombre: "Tabaco negro", desc: "Carga alta, para quien ya sabe lo que hay.", precio: 16, intensidad: 3, elegir: "cachimba", real: true },
  { id: "shisha-gofre", cat: "cachimbas", nombre: "Shisha y gofre", desc: "Cachimba de rubio con gofre, nata y la cobertura que quieras.", precio: 16, intensidad: 1, elegir: "cachimba-gofre", foto: f("shisha-gofre"), real: true },
  { id: "vip", cat: "cachimbas", nombre: "VIP barro negro", desc: "Tabaco importado en cazoleta de barro negro.", precio: 22, intensidad: 3, elegir: "cachimba", agotado: true, real: true },
  { id: "caz-rubio", cat: "cachimbas", nombre: "Segunda cazoleta, rubio", desc: "Alarga la sesión sin cambiar de cachimba.", precio: 6, elegir: "cazoleta", real: true },
  { id: "caz-fusion", cat: "cachimbas", nombre: "Segunda cazoleta, fusión", desc: "Alarga la sesión sin cambiar de cachimba.", precio: 7, elegir: "cazoleta", real: true },
  { id: "caz-negro", cat: "cachimbas", nombre: "Segunda cazoleta, negro", desc: "Alarga la sesión sin cambiar de cachimba.", precio: 7, elegir: "cazoleta", real: true },

  // Coctelería: ejemplos por confirmar
  { id: "amnesia", cat: "cocteles", nombre: "Amnesia Roja", desc: "Vodka, fresa, granada y borde de azúcar rojo.", precio: 9, foto: f("amnesia"), detalle: f("duo") },
  { id: "atardecer", cat: "cocteles", nombre: "Atardecer en Pau Claris", desc: "Ron blanco, pomelo, limón y sirope de frutos rojos.", precio: 9, foto: f("atardecer"), detalle: f("hielo") },
  { id: "mojito", cat: "cocteles", nombre: "Mojito de la casa", desc: "Ron, lima, hierbabuena y un golpe de melocotón.", precio: 8, foto: f("mojito") },
  { id: "margarita", cat: "cocteles", nombre: "Margarita Blanca", desc: "Tequila, triple seco, limón y sal en el borde.", precio: 9, foto: f("margarita"), detalle: f("margarita-sal") },

  // Copas: ejemplos por confirmar
  { id: "gin-prem", cat: "copas", nombre: "Gin-tonic premium", desc: "Hendrick's o Martin Miller's, con su botánico.", precio: 12 },
  { id: "gin", cat: "copas", nombre: "Gin-tonic", desc: "Seagram's, Tanqueray o Puerto de Indias.", precio: 9 },
  { id: "ron", cat: "copas", nombre: "Ron añejo", desc: "Barceló, Brugal o Santa Teresa.", precio: 9 },
  { id: "whisky", cat: "copas", nombre: "Whisky", desc: "Jack Daniel's, Ballantine's o Johnnie Walker.", precio: 9 },
  { id: "vodka", cat: "copas", nombre: "Vodka", desc: "Absolut o Grey Goose (+3 €, dilo en la nota).", precio: 9 },
  { id: "tequila", cat: "copas", nombre: "Tequila Rose, chupito", desc: "Crema de fresa, bien fría.", precio: 3 },

  // Botellas: ejemplos por confirmar
  { id: "b-seagrams", cat: "botellas", nombre: "Seagram's Gin 70 cl", desc: "Con ocho refrescos o tónicas.", precio: 80 },
  { id: "b-barcelo", cat: "botellas", nombre: "Barceló Añejo 70 cl", desc: "Con ocho refrescos.", precio: 80 },
  { id: "b-greygoose", cat: "botellas", nombre: "Grey Goose 70 cl", desc: "Con ocho refrescos o cuatro Red Bull.", precio: 130 },
  { id: "b-moet", cat: "botellas", nombre: "Moët & Chandon Brut", desc: "En cubitera, con copas para todos.", precio: 95 },

  // Sin alcohol
  { id: "mojito-sin", cat: "sin-alcohol", nombre: "Mojito sin alcohol Oblivion", desc: "Lima, menta fresca y soda.", precio: 6, real: true },
  { id: "redbull", cat: "sin-alcohol", nombre: "Red Bull", desc: "Lata de 250 ml, helada.", precio: 3.5, real: true },
  { id: "cola", cat: "sin-alcohol", nombre: "Coca-Cola o Zero", desc: "Botellín de cristal de 200 ml.", precio: 2.5, real: true },
  { id: "agua", cat: "sin-alcohol", nombre: "Agua mineral", desc: "50 cl.", precio: 2, real: true },
  { id: "te-moruno", cat: "sin-alcohol", nombre: "Té moruno para dos", desc: "Tetera con hierbabuena.", precio: 5 },

  // Dulce: ejemplos por confirmar (los productos existen, el precio no está publicado)
  { id: "batido", cat: "dulce", nombre: "Batido con nata", desc: "Chocolate, Oreo, Lotus o pistacho. Dilo en la nota.", precio: 5.5, foto: f("batido"), detalle: f("batido-macro") },
  { id: "gofre", cat: "dulce", nombre: "Gofre con nata", desc: "Recién hecho, con la cobertura que elijas.", precio: 5.5, elegir: "gofre", foto: f("gofre"), detalle: f("gofre-caramelo") },
  { id: "tarta", cat: "dulce", nombre: "Tarta de queso", desc: "Con chocolate caliente por encima.", precio: 5, foto: f("tarta") },
];

export const producto = (id: string) => CARTA.find((p) => p.id === id);
