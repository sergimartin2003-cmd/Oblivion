import { BlobPreconditionFailedError, get, put } from "@vercel/blob";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { aplicar, componer, MENU_BASE, SIN_CAMBIOS, type Cambio, type Guardado } from "../menu";

/**
 * Archivos privados en Vercel Blob. Cada entorno tiene su carpeta, así una versión de prueba no toca la carta
 * de verdad. En local, sin Vercel, se puede usar una carpeta del disco con CARTA_DISCO=./.datos
 */
const DISCO = process.env.CARTA_DISCO;
const ENTORNO = process.env.VERCEL_ENV ?? "local";
export const hayAlmacen = () => !!(DISCO || process.env.BLOB_READ_WRITE_TOKEN);

export class Pisado extends Error {}
interface Archivo {
  texto: string;
  /** Para saber si alguien lo ha cambiado entre que se lee y se guarda */
  etag: string;
}

export async function leerArchivo(nombre: string): Promise<Archivo | null> {
  if (DISCO) {
    const texto = await readFile(join(DISCO, nombre), "utf8").catch(() => null);
    return texto === null ? null : { texto, etag: texto };
  }
  const r = await get(`${ENTORNO}/${nombre}`, { access: "private", useCache: false });
  if (!r || r.statusCode !== 200) return null;
  return { texto: await new Response(r.stream).text(), etag: r.blob.etag };
}

/** antes = lo que se leyó. null = no existía, y si ya existe no se toca */
export async function guardarArchivo(nombre: string, texto: string, antes: Archivo | null) {
  if (DISCO) {
    if ((await leerArchivo(nombre))?.etag !== antes?.etag) throw new Pisado();
    await mkdir(DISCO, { recursive: true });
    return writeFile(join(DISCO, nombre), texto);
  }
  try {
    await put(`${ENTORNO}/${nombre}`, texto, {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
      ...(antes ? { allowOverwrite: true, ifMatch: antes.etag } : { allowOverwrite: false }),
    });
  } catch (e) {
    if (e instanceof BlobPreconditionFailedError || (!antes && (await leerArchivo(nombre)))) throw new Pisado();
    throw e;
  }
}

/* ---------- La carta ---------- */

const ARCHIVO = "carta.json";
const ETIQUETA = "carta";
const abrir = (a: Archivo | null): Guardado => (a ? { ...SIN_CAMBIOS, ...(JSON.parse(a.texto) as Guardado) } : SIN_CAMBIOS);

/** La copia rápida que leen los clientes. Se tira en cuanto el panel guarda algo */
const leerCarta = unstable_cache(
  async () => {
    if (!hayAlmacen()) return SIN_CAMBIOS;
    const a = await leerArchivo(ARCHIVO);
    // La primera vez se deja creada, vacía: así se nota enseguida si el almacén no deja escribir
    if (!a) await guardarArchivo(ARCHIVO, JSON.stringify(SIN_CAMBIOS), null).catch((e) => e instanceof Pisado || console.error("Almacén de la carta:", e));
    return abrir(a);
  },
  ["carta-v1", ENTORNO],
  { tags: [ETIQUETA] },
);

/** Para pintar la web. Si el almacén falla, sale la carta del código en vez de un error */
export const cartaActual = () =>
  leerCarta().then(componer, (e) => {
    console.error("Almacén de la carta:", e);
    return MENU_BASE;
  });

/** Siempre parte de lo último guardado. Si justo ha guardado otra persona, lo vuelve a intentar encima */
export async function cambiarCarta(c: Cambio): Promise<Guardado> {
  for (let vez = 0; ; vez++) {
    const antes = await leerArchivo(ARCHIVO);
    const despues = aplicar(abrir(antes), c);
    try {
      await guardarArchivo(ARCHIVO, JSON.stringify(despues), antes);
      revalidateTag(ETIQUETA, { expire: 0 });
      revalidatePath("/");
      revalidatePath("/api/carta");
      return despues;
    } catch (e) {
      if (!(e instanceof Pisado) || vez >= 4) throw e;
    }
  }
}
