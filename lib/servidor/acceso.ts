import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { guardarArchivo, hayAlmacen, leerArchivo, Pisado } from "./almacen";

/**
 * Entrada al panel de la carta. La contraseña la elige el dueño la primera vez, con un enlace de un solo uso.
 * Aquí solo está la huella de ese enlace, que no sirve para reconstruirlo. De la contraseña se guarda su
 * huella (scrypt), en el almacén privado.
 *
 * Si se olvida: borrar production/acceso.json en Vercel, Storage, oblivion-carta, y volver a abrir el enlace.
 */
const HUELLA_ALTA = process.env.ALTA_HUELLA ?? "41eb45b2da1a6d74b3004842290f0e5d66cf82b8d498b8dc8600e83285900f1c";
const ARCHIVO = "acceso.json";
const GALLETA = "oblivion_carta";
const DIAS = 30;
export const MINIMO = 10;

interface Acceso {
  sal: string;
  huella: string;
  /** Firma las sesiones */
  secreto: string;
}

const igual = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);
const triturar = (clave: string, sal: string) =>
  new Promise<Buffer>((ok, mal) => scrypt(clave.normalize("NFC"), sal, 64, (e, r) => (e ? mal(e) : ok(r))));
const firmar = (secreto: string, hasta: number) => createHmac("sha256", secreto).update(String(hasta)).digest();

const leer = async (): Promise<Acceso | null> => {
  const a = await leerArchivo(ARCHIVO);
  return a ? (JSON.parse(a.texto) as Acceso) : null;
};

export type Situacion = "sin-almacen" | "sin-clave" | "fuera" | "dentro";
export async function situacion(): Promise<Situacion> {
  if (!hayAlmacen()) return "sin-almacen";
  const acceso = await leer();
  if (!acceso) return "sin-clave";
  const [hasta, firma] = ((await cookies()).get(GALLETA)?.value ?? "").split(".");
  const vale = Number(hasta) > Date.now() && !!firma && igual(Buffer.from(firma, "base64url"), firmar(acceso.secreto, Number(hasta)));
  return vale ? "dentro" : "fuera";
}

async function abrirSesion(secreto: string) {
  const hasta = Date.now() + DIAS * 86_400_000;
  (await cookies()).set(GALLETA, `${hasta}.${firmar(secreto, hasta).toString("base64url")}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production" && !process.env.CARTA_DISCO,
    path: "/",
    maxAge: DIAS * 86_400,
  });
}

/** Crea la contraseña. Solo funciona con el enlace bueno y si aún no hay ninguna */
export async function darDeAlta(enlace: string, clave: string): Promise<string | null> {
  if (!igual(createHash("sha256").update(enlace).digest(), Buffer.from(HUELLA_ALTA, "hex"))) return "Este enlace no es válido. Abre el enlace de activación completo.";
  if (clave.length < MINIMO || clave.length > 200) return `La contraseña necesita al menos ${MINIMO} letras o números.`;
  const sal = randomBytes(16).toString("hex");
  const acceso: Acceso = { sal, huella: (await triturar(clave, sal)).toString("hex"), secreto: randomBytes(32).toString("hex") };
  try {
    await guardarArchivo(ARCHIVO, JSON.stringify(acceso), null);
  } catch (e) {
    if (e instanceof Pisado) return "El panel ya tiene contraseña. Entra con ella.";
    throw e;
  }
  await abrirSesion(acceso.secreto);
  return null;
}

/** Fallos seguidos. Con cada uno hay que esperar más */
let fallos = 0;
let libre = 0;

export async function entrar(clave: string): Promise<string | null> {
  if (Date.now() < libre) return `Demasiados intentos. Espera ${Math.ceil((libre - Date.now()) / 1000)} segundos.`;
  const acceso = await leer();
  if (!acceso) return "Aún no hay contraseña. Abre el enlace de activación.";
  if (!igual(await triturar(clave.slice(0, 200), acceso.sal), Buffer.from(acceso.huella, "hex"))) {
    if (++fallos >= 5) libre = Date.now() + Math.min(300_000, 5000 * 2 ** (fallos - 5));
    return "Contraseña incorrecta.";
  }
  fallos = 0;
  await abrirSesion(acceso.secreto);
  return null;
}

export const salir = async () => void (await cookies()).delete(GALLETA);
