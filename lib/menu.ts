import { CARTA, conMarca, esCubata, GRUPOS, MES, SABORES } from "./carta";
import type { Linea, Menu, Producto, Sabor, Tabaco, Vibe } from "./tipos";

/** Lo que se guarda en internet: solo lo que cambia respecto a la carta del código */
export interface Guardado {
  rev: number;
  cambios: Record<string, Partial<Producto> | Partial<Sabor>>;
  productos: Producto[];
  sabores: Sabor[];
  quitados: string[];
}
export const SIN_CAMBIOS: Guardado = { rev: 0, cambios: {}, productos: [], sabores: [], quitados: [] };

/** Órdenes que manda el panel. Van de una en una para que dos personas no se pisen */
export type Cambio =
  | { tipo: "editar"; id: string; datos: Record<string, unknown> }
  | { tipo: "producto"; id: string; datos: Record<string, unknown> }
  | { tipo: "sabor"; id: string; datos: Record<string, unknown> }
  | { tipo: "quitar"; id: string }
  | { tipo: "reponer"; id: string };

/** Bebidas y comida abren su ficha solo si hay algo que elegir. Los cubatas siempre: hay que saber con qué */
const conOpciones = (p: Producto): Producto =>
  p.cat === "bebidas" || p.cat === "comida" ? { ...p, elegir: p.variantes?.length || p.otra || p.anadido || esCubata(p.grupo) ? "variante" : undefined } : p;

export function componer(g: Guardado): Menu {
  const fuera = new Set(g.quitados);
  const montar = <T extends { id: string }>(l: T[]) => l.filter((x) => !fuera.has(x.id)).map((x) => ({ ...x, ...g.cambios[x.id] }) as T);
  return { rev: g.rev, productos: montar([...CARTA, ...g.productos]).map(conOpciones), sabores: montar([...SABORES, ...g.sabores]) };
}
export const MENU_BASE = componer(SIN_CAMBIOS);

/* ---------- Consultas ---------- */

export const buscar = (m: Menu, id: string) => m.productos.find((p) => p.id === id);

/** La shisha del mes, vista como un sabor más */
function mesComoSabor(m: Menu, tabaco: Tabaco): Sabor[] {
  const p = buscar(m, MES);
  return p && !p.agotado && p.tabacos?.includes(tabaco) ? [{ id: MES, nombre: p.nombre, marca: "", tabaco, vibes: p.vibes ?? [] }] : [];
}

/** Sabores que quedan de un tabaco */
export const saboresDe = (m: Menu, tabaco: Tabaco) => [...m.sabores.filter((s) => s.tabaco === tabaco && !s.agotado), ...mesComoSabor(m, tabaco)];

/** Lo que se puede elegir en una shisha: la rubia solo rubio, la negra solo negro, y las demás los dos sin repetir */
export function saboresPara(m: Menu, t: Producto["tabaco"]): Sabor[] {
  if (t === "rubio" || t === "negro") return saboresDe(m, t);
  const vistos = new Set<string>();
  return [...saboresDe(m, "rubio"), ...saboresDe(m, "negro")].filter((s) => {
    const n = conMarca(s).toLowerCase();
    return !vistos.has(n) && vistos.add(n);
  });
}

/** Por marcas, en el orden de la carta. Los que no tienen van al final de su tabaco */
export function agrupar(l: Sabor[], mezclados = false) {
  const grupos = new Map<string, Sabor[]>();
  for (const s of l) {
    const titulo = s.marca ? (mezclados && s.tabaco === "negro" ? `${s.marca}, negro` : s.marca) : s.tabaco === "negro" ? "Tabaco negro" : s.id === MES ? "Shisha del mes" : "Otros sabores";
    grupos.set(titulo, [...(grupos.get(titulo) ?? []), s]);
  }
  return [...grupos].map(([titulo, sabores]) => ({ titulo, sabores }));
}

/** Pone a la línea del pedido el precio de ahora y avisa si algo se ha agotado desde que la añadió */
export function ponerAlDia(l: Linea, m: Menu): Linea {
  if (!l.usa) return l;
  const [id, ...sabores] = l.usa;
  const p = buscar(m, id);
  const quedan = new Set([...saboresDe(m, "rubio"), ...saboresDe(m, "negro")].map((s) => s.id));
  return { ...l, precio: p ? p.precio : l.precio, agotada: !p || !!p.agotado || sabores.some((s) => !quedan.has(s)) };
}

/* ---------- Cambios del panel ---------- */

/** El cambio no se puede hacer. El mensaje es para quien usa el panel */
export class NoVale extends Error {}

export const VIBES_ID: Vibe[] = ["dulce", "frutal", "fresco", "intenso"];
const TABACOS_ID: Tabaco[] = ["rubio", "negro"];

const texto = (v: unknown, max: number, que: string) => {
  const t = typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "";
  if (t.length > max) throw new NoVale(`${que}: como mucho ${max} letras.`);
  return t;
};
const varios = <T extends string>(v: unknown, validos: T[]) => validos.filter((x) => Array.isArray(v) && v.includes(x));

/** Se queda solo con los campos que se pueden cambiar, ya revisados */
function revisar(d: Record<string, unknown>, es: "producto" | "sabor") {
  const r: Partial<Producto> & Partial<Sabor> = {};
  if ("nombre" in d) {
    r.nombre = texto(d.nombre, 60, "El nombre");
    if (!r.nombre) throw new NoVale("Falta el nombre.");
  }
  if ("agotado" in d) r.agotado = d.agotado === true;
  if ("vibes" in d) r.vibes = varios(d.vibes, VIBES_ID);
  if (es === "sabor") {
    if ("marca" in d) r.marca = texto(d.marca, 30, "La marca");
    if ("tabaco" in d) {
      if (!TABACOS_ID.includes(d.tabaco as Tabaco)) throw new NoVale("Elige si es de tabaco rubio o negro.");
      r.tabaco = d.tabaco as Tabaco;
    }
    return r;
  }
  if ("desc" in d) r.desc = texto(d.desc, 160, "La descripción");
  if ("nuevo" in d) r.nuevo = d.nuevo === true;
  if ("grupo" in d) {
    if (!GRUPOS.includes(d.grupo as string)) throw new NoVale("Elige qué tipo de bebida es.");
    r.grupo = d.grupo as string;
  }
  if ("variantes" in d) {
    const v = (Array.isArray(d.variantes) ? d.variantes : []).map((x) => texto(x, 40, "Cada opción")).filter(Boolean);
    r.variantes = [...new Set(v)];
    if (r.variantes.length > 25) throw new NoVale("Como mucho 25 opciones.");
  }
  if ("tabacos" in d) {
    r.tabacos = varios(d.tabacos, TABACOS_ID);
    if (!r.tabacos.length) throw new NoVale("Elige con qué tabaco se sirve.");
  }
  if ("precio" in d) {
    const n = d.precio;
    if (n !== null && (typeof n !== "number" || !Number.isFinite(n) || n < 0 || n > 999)) throw new NoVale("El precio tiene que estar entre 0 y 999 €.");
    r.precio = n === null ? null : Math.round((n as number) * 100) / 100;
  }
  return r;
}

/** Aplica una orden del panel. Lanza NoVale con el motivo si no vale */
export function aplicar(g: Guardado, c: Cambio): Guardado {
  const todos = [...CARTA, ...g.productos, ...SABORES, ...g.sabores];
  const existe = todos.find((x) => x.id === c.id);
  const mas = { ...g, rev: g.rev + 1 };
  if (c.tipo === "producto" || c.tipo === "sabor") {
    if (existe || !/^[\w-]{8,60}$/.test(c.id)) throw new NoVale("No se ha podido añadir. Prueba otra vez.");
    if (g.productos.length + g.sabores.length >= 500) throw new NoVale("La carta está llena: quita algo antes de añadir más.");
    if (c.tipo === "producto") {
      if (c.datos.cat !== "bebidas" && c.datos.cat !== "comida") throw new NoVale("Elige si es bebida o comida.");
      return { ...mas, productos: [...g.productos, { precio: null, ...revisar({ nombre: "", ...c.datos }, "producto"), id: c.id, cat: c.datos.cat } as Producto] };
    }
    return { ...mas, sabores: [...g.sabores, { marca: "", vibes: [], ...revisar({ nombre: "", tabaco: "", ...c.datos }, "sabor"), id: c.id } as Sabor] };
  }
  if (!existe) throw new NoVale("Eso ya no está en la carta. Recarga la página.");
  if (c.tipo === "quitar") {
    if ("cat" in existe && existe.cat !== "bebidas" && existe.cat !== "comida") throw new NoVale("Las cachimbas y las cazoletas no se quitan: márcalas como agotadas.");
    return { ...mas, quitados: [...new Set([...g.quitados, c.id])] };
  }
  if (c.tipo === "reponer") return { ...mas, quitados: g.quitados.filter((x) => x !== c.id) };
  return { ...mas, cambios: { ...g.cambios, [c.id]: { ...g.cambios[c.id], ...revisar(c.datos, "cat" in existe ? "producto" : "sabor") } } };
}
