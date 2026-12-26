/** Las categorías de la carta del local */
export type CategoriaId = "mezcla" | "shishas" | "cazoletas" | "bebidas";

export interface Producto {
  id: string;
  cat: CategoriaId;
  nombre: string;
  /** null = por especificar. Sin poner = no hace falta explicar nada */
  desc?: string | null;
  /** null = por especificar */
  precio: number | null;
  /** Carga del tabaco: 1 rubio, 2 fusión, 3 negro */
  intensidad?: 1 | 2 | 3;
  /** Qué hay que elegir antes de añadirlo al pedido */
  elegir?: "cachimba" | "cazoleta" | "variante";
  /** Solo lleva tabaco rubio, así que se elige entre los sabores por marca */
  rubio?: true;
  /** Con elegir "variante": cuál de ellas quiere */
  variantes?: string[];
  agotado?: boolean;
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
