import { producto } from "./carta";
import { uid } from "./formato";
import type { EstadoBar, Linea, Mezcla, Pedido } from "./tipos";

/**
 * Estado compartido entre pestañas del mismo navegador.
 * localStorage guarda, BroadcastChannel avisa al instante y el evento "storage" cubre
 * a los navegadores sin canal. Para unir el móvil del cliente con la tablet del bar hace
 * falta un servidor: basta con sustituir leer(), guardar() y escuchar() por esa conexión.
 */
const CLAVE = "oblivion:bar:v4";
/** Versiones anteriores: de ellas solo se rescatan las reservas */
const VIEJAS = ["oblivion:bar:v3", "oblivion:bar:v2"];
const DURACION_TURNO = 14 * 3600_000;

export const VACIO: EstadoBar = {
  rev: 0,
  turno: 0,
  contador: 0,
  pedidos: [],
  avisos: [],
  reservas: [],
  tiradas: [],
  ocupadas: [],
};

let estado: EstadoBar = VACIO;
let canal: BroadcastChannel | null = null;
let iniciado = false;
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());

function leer(clave = CLAVE): EstadoBar | null {
  try {
    const t = localStorage.getItem(clave);
    return t ? (JSON.parse(t) as EstadoBar) : null;
  } catch {
    return null;
  }
}

function guardar(e: EstadoBar) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(e));
  } catch {
    /* Modo privado o disco lleno: seguimos en memoria */
  }
}

function recibir(nuevo: EstadoBar | null) {
  if (nuevo && nuevo.rev > estado.rev) {
    estado = nuevo;
    avisar();
  }
}

function escuchar() {
  window.addEventListener("storage", (e) => {
    if (e.key === CLAVE && e.newValue) recibir(JSON.parse(e.newValue) as EstadoBar);
  });
  if ("BroadcastChannel" in window) {
    canal = new BroadcastChannel(CLAVE);
    canal.onmessage = (e) => recibir(e.data as EstadoBar);
  }
}

function iniciar() {
  if (iniciado) return;
  iniciado = true;
  escuchar();
  const previo = leer();
  if (previo && Date.now() - previo.turno < DURACION_TURNO) {
    estado = previo;
  } else {
    // Empieza un turno nuevo, pero las reservas no caducan con el turno
    estado = { ...turnoDemo(), reservas: [previo, ...VIEJAS.map(leer)].find(Boolean)?.reservas ?? [], rev: (previo?.rev ?? 0) + 1 };
    guardar(estado);
  }
}

export const almacen = {
  suscribir(f: () => void) {
    iniciar();
    oyentes.add(f);
    return () => {
      oyentes.delete(f);
    };
  },
  ver: () => estado,
  verServidor: () => VACIO,
  /** Parte siempre de la versión más reciente para no pisar lo que haya hecho la otra pestaña */
  cambiar(f: (e: EstadoBar) => EstadoBar) {
    iniciar();
    const disco = leer();
    const base = disco && disco.rev > estado.rev ? disco : estado;
    estado = { ...f(base), rev: base.rev + 1 };
    guardar(estado);
    canal?.postMessage(estado);
    avisar();
  },
};

/** Turno sin pedidos ni avisos */
export const turnoVacio = (): EstadoBar => ({ ...VACIO, turno: Date.now() });

/* ---------- Pedidos de ejemplo ---------- */

/** Nombre y precio salen de la carta, así los ejemplos no se inventan nada */
const de = (id: string, cantidad = 1, opciones: string[] = []): Linea => {
  const { nombre, precio, cat } = producto(id);
  return { id: uid(), productoId: id, nombre, precio, cat, cantidad, opciones, nota: "" };
};
const deRuleta = (mezcla: Mezcla, tabaco: "rubio" | "fusion" | "negro", opciones: string[]): Linea => ({ ...de(tabaco, 1, opciones), productoId: "mezcla", nombre: mezcla.nombre, mezcla });

export function turnoDemo(): EstadoBar {
  const ya = Date.now();
  const hace = (min: number) => ya - min * 60_000;
  const m1: Mezcla = { nombre: "Isla Sin Cobertura", base: "Hawaii (Adalya)", toque: "Frambuesa (Darkiside)", final: "Coco (Hookain)" };
  const m2: Mezcla = { nombre: "Amnesia Polar", base: "Menta (Taboo)", toque: "Limón (Revoshi)", final: "Base fría (Alfakher)" };
  const p = (
    numero: number,
    mesa: number,
    min: number,
    est: Pedido["estado"],
    lineas: Linea[],
    nota = "",
    propina = 0,
  ): Pedido => ({
    id: uid(), numero, mesa, lineas, nota, propina, estado: est,
    creado: hace(min), actualizado: hace(Math.max(0, min - 4)), cerrado: false,
  });
  return {
    rev: 0,
    turno: ya,
    contador: 6,
    pedidos: [
      p(6, 7, 1.4, "recibido", [deRuleta(m1, "fusion", ["Tabaco fusión", "Kaloud", "Agua", "2 boquillas"]), de("mojito", 2, ["Clásico"])]),
      p(5, 11, 4.2, "recibido", [de("refresco", 3, ["Coca-Cola Zero"]), de("caz-rubio", 1, ["Hawaii (Adalya)"])], "Una sin hielo"),
      p(4, 3, 9.6, "preparando", [de("negro", 1, ["Menta (Revoshi Black)", "Provost", "Hielo extra", "1 boquilla"]), de("redbull", 2)]),
      p(3, 14, 12.8, "camino", [deRuleta(m2, "rubio", ["Tabaco rubio", "Kaloud", "Hielo extra", "3 boquillas"])]),
      p(2, 5, 38, "entregado", [de("rubio", 2, ["Kiwi (Holster)", "Kaloud", "Agua", "2 boquillas"]), de("refresco", 4, ["Coca-Cola"])], "", 5),
      p(1, 3, 52, "entregado", [de("mojito", 2, ["Clásico"]), de("agua")]),
    ],
    avisos: [{ id: uid(), mesa: 5, tipo: "carbon", creado: hace(2.1), atendido: null }],
    reservas: [],
    tiradas: [
      { id: uid(), mesa: 7, mezcla: m1, creado: hace(2) },
      { id: uid(), mesa: 14, mezcla: m2, creado: hace(14) },
    ],
    ocupadas: [1, 2, 6, 8, 9, 10, 12, 16],
  };
}
