/** Datos del local. Es el único archivo que hay que tocar para cambiarlos. */
export const LOCAL = {
  /** true = avisa de que los pedidos y reservas no llegan al bar y oculta la web en Google. Ponlo en false al estrenarla */
  demo: true,
  nombre: "Oblivion Lounge",
  direccion: "Carrer de Pau Claris, 19",
  poblacion: "08830 Sant Boi de Llobregat",
  telefono: "655 14 05 02",
  telefonoEnlace: "+34655140502",
  instagram: "https://www.instagram.com/oblivion_lounge/",
  mapa: "https://www.google.com/maps/search/?api=1&query=Oblivion+Lounge+Sant+Boi&query_place_id=ChIJC_pzglOdpBIRwueYkUru34w",
  /** Pega aquí la playlist del bar y aparecerá el enlace en el reproductor */
  playlist: "",
  /** Número de mesas. Con mesasConfirmadas en false es un relleno: la web funciona, pero no presume de cuántas hay */
  mesas: 16,
  mesasConfirmadas: false,
};

/** Lo que dura una reserva si nadie la cambia, en minutos. Relleno por confirmar: al cliente no se le dice */
export const DURACION_RESERVA = 150;

/** Minutos desde las 00:00. El cierre pasa de 1440 porque es de madrugada. Índice 0 = domingo */
const HORARIO: ({ abre: number; cierra: number } | null)[] = [
  { abre: 1080, cierra: 1530 },
  null,
  { abre: 1080, cierra: 1530 },
  { abre: 1080, cierra: 1530 },
  { abre: 1080, cierra: 1530 },
  { abre: 1080, cierra: 1620 },
  { abre: 1080, cierra: 1620 },
];

export const HORARIO_TEXTO = [
  { dias: "Martes a jueves y domingo", horas: "18:00 a 1:30" },
  { dias: "Viernes y sábado", horas: "18:00 a 3:00" },
  { dias: "Lunes", horas: "Cerrado" },
];

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const CORTOS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const hora = (min: number) => {
  const m = min % 1440;
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
};
const articulo = (min: number) => (Math.floor((min % 1440) / 60) === 1 ? "la" : "las");

/** «a las 21:30», «a la 1:00» */
export const aLas = (min: number) => `a ${articulo(min)} ${hora(min)}`;

/** Abierto o cerrado según la hora de Sant Boi, esté donde esté el cliente */
export function estadoLocal(ahora: number): { abierto: boolean; texto: string } {
  const p = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(ahora);
  const de = (t: string) => p.find((x) => x.type === t)?.value ?? "0";
  const dia = CORTOS.indexOf(de("weekday"));
  const min = Number(de("hour")) * 60 + Number(de("minute"));

  const ayer = HORARIO[(dia + 6) % 7];
  const hoy = HORARIO[dia];
  const cierre =
    ayer && min + 1440 < ayer.cierra
      ? ayer.cierra
      : hoy && min >= hoy.abre && min < hoy.cierra
        ? hoy.cierra
        : null;
  if (cierre !== null) {
    return { abierto: true, texto: `Abierto ahora, hasta ${articulo(cierre)} ${hora(cierre)}` };
  }
  if (hoy && min < hoy.abre) return { abierto: false, texto: `Abrimos hoy a las ${hora(hoy.abre)}` };
  for (let i = 1; i <= 7; i++) {
    const d = (dia + i) % 7;
    const h = HORARIO[d];
    if (h) {
      const cuando = i === 1 ? "mañana" : `el ${DIAS[d]}`;
      return { abierto: false, texto: `Abrimos ${cuando} a las ${hora(h.abre)}` };
    }
  }
  return { abierto: false, texto: "Cerrado" };
}

/** Apertura y cierre de una fecha (AAAA-MM-DD), o null si ese día no se abre */
export function horarioDe(fecha: string) {
  const [a, m, d] = fecha.split("-").map(Number);
  if (!a || !m || !d) return null;
  return HORARIO[new Date(a, m - 1, d).getDay()];
}
