/** Las categorías de la carta del local */
export type CategoriaId = "mezcla" | "shishas" | "cazoletas" | "bebidas" | "comida";

/** Cada sabor es de uno de los dos */
export type Tabaco = "rubio" | "negro";
/** Cómo es un sabor. Lo usan la ruleta y su recomendador */
export type Vibe = "dulce" | "frutal" | "fresco" | "intenso";

export interface Sabor {
  id: string;
  nombre: string;
  /** Vacía si el bar no la ha dado */
  marca: string;
  tabaco: Tabaco;
  /** Sin nada, solo sale en la ruleta con «Sorpréndeme» */
  vibes: Vibe[];
  agotado?: boolean;
}

export interface Producto {
  id: string;
  cat: CategoriaId;
  nombre: string;
  desc?: string;
  /** null = por especificar */
  precio: number | null;
  /** Carga del tabaco: 1 rubio, 2 fusión, 3 negro */
  intensidad?: 1 | 2 | 3;
  /** Qué hay que elegir antes de añadirlo al pedido. En bebidas y comida se calcula solo (lib/menu.ts) */
  elegir?: "cachimba" | "cazoleta" | "variante";
  /** Qué sabores se pueden elegir. Fusión y VIP llevan los de rubio y los de negro */
  tabaco?: Tabaco | "fusion" | "vip";
  /** Solo la shisha del mes: con qué tabaco se sirve y cómo es */
  tabacos?: Tabaco[];
  vibes?: Vibe[];
  /** En las bebidas: cócteles, ron, batidos… (GRUPOS, en lib/carta.ts) */
  grupo?: string;
  /** Hay que elegir una de estas */
  variantes?: string[];
  /** Además de las variantes se puede escribir otra cosa. Es el texto del botón */
  otra?: string;
  /** Se puede pedir con esto, sin que cambie el precio */
  anadido?: string;
  nuevo?: boolean;
  agotado?: boolean;
}

/** Lo que ve el cliente: la carta del código más los cambios hechos en /admin */
export interface Menu {
  /** Sube con cada cambio, para saber cuál es más reciente */
  rev: number;
  productos: Producto[];
  sabores: Sabor[];
}

export interface Mezcla {
  nombre: string;
  base: string;
  toque: string;
  final: string;
}

export interface Linea {
  id: string;
  productoId: string;
  nombre: string;
  /** null = el bar aún no ha dado el precio */
  precio: number | null;
  cantidad: number;
  cat: CategoriaId;
  opciones: string[];
  mezcla?: Mezcla;
  nota: string;
  /** Ids de la carta de los que depende: primero el producto que pone el precio, luego los sabores */
  usa?: string[];
  /** Algo de lo que lleva se ha agotado después de añadirla */
  agotada?: boolean;
}

export type EstadoPedido = "recibido" | "preparando" | "camino" | "entregado";

export interface Pedido {
  id: string;
  numero: number;
  mesa: number;
  lineas: Linea[];
  propina: number;
  nota: string;
  estado: EstadoPedido;
  creado: number;
  actualizado: number;
  /** La mesa ya ha pagado y se ha ido */
  cerrado: boolean;
}

export type TipoAviso = "carbon" | "camarero" | "cuenta-tarjeta" | "cuenta-efectivo";

export interface Aviso {
  id: string;
  mesa: number;
  tipo: TipoAviso;
  creado: number;
  atendido: number | null;
}

export type EstadoReserva =
  | "pendiente"
  | "confirmada"
  | "sentada"
  | "terminada"
  | "ausente"
  | "cancelada"
  | "bloqueo";

export interface Reserva {
  id: string;
  /** Número de sofá, igual que el de la mesa */
  sofa: number;
  /** Noche a la que pertenece (AAAA-MM-DD). La 1:00 del sábado sigue siendo la noche del viernes */
  fecha: string;
  /** Minutos desde las 0:00 de esa fecha. Pasa de 1440 de madrugada */
  inicio: number;
  duracion: number;
  personas: number;
  nombre: string;
  telefono: string;
  botella: string;
  ocasion: string;
  nota: string;
  origen: "web" | "teléfono" | "en el bar";
  estado: EstadoReserva;
  creado: number;
}

export interface Tirada {
  id: string;
  mesa: number | null;
  mezcla: Mezcla;
  creado: number;
}

/** Todo lo que comparten la web del cliente y el panel del bar */
export interface EstadoBar {
  rev: number;
  turno: number;
  contador: number;
  pedidos: Pedido[];
  avisos: Aviso[];
  reservas: Reserva[];
  tiradas: Tirada[];
  /** Mesas que el personal marca a mano (gente que no pide por el móvil) */
  ocupadas: number[];
}
