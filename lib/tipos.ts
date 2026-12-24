export type CategoriaId =
  | "cachimbas"
  | "cocteles"
  | "copas"
  | "botellas"
  | "sin-alcohol"
  | "dulce";

export interface Producto {
  id: string;
  cat: CategoriaId;
  nombre: string;
  desc: string;
  precio: number;
  foto?: string;
  /** Carga del tabaco: 1 rubio, 2 fusión, 3 negro */
  intensidad?: 1 | 2 | 3;
  /** Qué hay que elegir antes de añadirlo al pedido */
  elegir?: "cachimba" | "cachimba-gofre" | "cazoleta" | "gofre";
  agotado?: boolean;
  /** true = nombre y precio publicados por el local. Sin marcar = ejemplo por confirmar */
  real?: boolean;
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
  precio: number;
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

export interface Reserva {
  id: string;
  nombre: string;
  telefono: string;
  zona: string;
  fecha: string;
  hora: string;
  personas: number;
  botella: string;
  estado: "pendiente" | "confirmada" | "rechazada";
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
