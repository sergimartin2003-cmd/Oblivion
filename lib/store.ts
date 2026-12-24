import type { EstadoBar, Linea, Mezcla, Pedido } from "./tipos";
import { uid } from "./formato";

/**
 * Estado compartido entre pestañas del mismo navegador.
 * localStorage guarda, BroadcastChannel avisa al instante y el evento "storage" cubre
 * a los navegadores sin canal. Para unir el móvil del cliente con la tablet del bar hace
 * falta un servidor: basta con sustituir leer(), guardar() y escuchar() por esa conexión.
 */
const CLAVE = "oblivion:bar:v1";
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

function leer(): EstadoBar | null {
  try {
    const t = localStorage.getItem(CLAVE);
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
    estado = { ...turnoDemo(), rev: (previo?.rev ?? 0) + 1 };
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

/* ---------- Turno de demostración ---------- */

const linea = (
  productoId: string,
  nombre: string,
  precio: number,
  cat: Linea["cat"],
  cantidad = 1,
  opciones: string[] = [],
  mezcla?: Mezcla,
  nota = "",
): Linea => ({ id: uid(), productoId, nombre, precio, cat, cantidad, opciones, mezcla, nota });

export function turnoDemo(): EstadoBar {
  const ya = Date.now();
  const hace = (min: number) => ya - min * 60_000;
  const m1: Mezcla = { nombre: "Isla Sin Cobertura", base: "Hawai", toque: "Maracuyá", final: "Hierbabuena" };
  const m2: Mezcla = { nombre: "Amnesia Polar", base: "Cítricos Helados", toque: "Pera", final: "Extra Hielo" };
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
      p(6, 7, 1.4, "recibido", [
        linea("mezcla", m1.nombre, 14, "cachimbas", 1, ["Fusión", "Kaloud", "Agua", "2 boquillas"], m1),
        linea("amnesia", "Amnesia Roja", 9, "cocteles", 2),
      ]),
      p(5, 11, 4.2, "recibido", [linea("cola", "Coca-Cola o Zero", 2.5, "sin-alcohol", 3), linea("gofre", "Gofre con nata", 5.5, "dulce", 1, ["Lotus"])], "Una sin hielo"),
      p(4, 3, 9.6, "preparando", [
        linea("negro", "Tabaco negro", 16, "cachimbas", 1, ["Doble Manzana", "Provost", "Hielo extra", "1 boquilla"]),
        linea("gin", "Gin-tonic", 9, "copas", 2),
      ]),
      p(3, 14, 12.8, "camino", [linea("mezcla", m2.nombre, 12, "cachimbas", 1, ["Rubio", "Kaloud", "Hielo extra", "3 boquillas"], m2)]),
      p(2, 5, 38, "entregado", [linea("b-barcelo", "Barceló Añejo 70 cl", 80, "botellas"), linea("rubio", "Tabaco rubio", 12, "cachimbas", 2, ["Love 66", "Kaloud", "Agua", "2 boquillas"])], "", 10),
      p(1, 3, 52, "entregado", [linea("mojito", "Mojito de la casa", 8, "cocteles", 2), linea("batido", "Batido con nata", 5.5, "dulce", 1)]),
    ],
    avisos: [{ id: uid(), mesa: 5, tipo: "carbon", creado: hace(2.1), atendido: null }],
    reservas: [
      { id: uid(), nombre: "Laia M.", telefono: "600 000 000", zona: "Sala reservada", fecha: proximo(6), hora: "23:00", personas: 8, botella: "Barceló Añejo 70 cl", estado: "pendiente", creado: hace(25) },
    ],
    tiradas: [
      { id: uid(), mesa: 7, mezcla: m1, creado: hace(2) },
      { id: uid(), mesa: 14, mezcla: m2, creado: hace(14) },
    ],
    ocupadas: [1, 2, 6, 8, 9, 10, 12, 16],
  };
}

/** Fecha del próximo día de la semana indicado (6 = sábado) */
function proximo(diaSemana: number) {
  const d = new Date();
  d.setDate(d.getDate() + (((diaSemana - d.getDay() + 7) % 7) || 7));
  return fechaISO(d);
}

export const fechaISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
