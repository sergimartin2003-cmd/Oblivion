import { NextResponse, type NextRequest } from "next/server";
import { componer, NoVale, type Cambio } from "@/lib/menu";
import { darDeAlta, entrar, salir, situacion } from "@/lib/servidor/acceso";
import { cambiarCarta, Pisado } from "@/lib/servidor/almacen";

const TIPOS: Cambio["tipo"][] = ["editar", "producto", "sabor", "quitar", "reponer"];
const no = (error: string, status = 400) => NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
const si = (datos: object = {}) => NextResponse.json(datos, { headers: { "Cache-Control": "no-store" } });

/** Todo lo que hace el panel de la carta: alta, entrar, salir y guardar cambios */
export async function POST(req: NextRequest, { params }: { params: Promise<{ accion: string }> }) {
  // Solo desde la propia web
  const origen = req.headers.get("origin");
  if (!origen || new URL(origen).host !== req.headers.get("host") || !req.headers.get("content-type")?.startsWith("application/json")) return no("Petición no permitida.", 403);
  const { accion } = await params;
  const d = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!d || typeof d !== "object") return no("Petición no válida.");
  const t = (v: unknown) => (typeof v === "string" ? v : "");

  try {
    if (accion === "alta" || accion === "entrar") {
      const fallo = accion === "alta" ? await darDeAlta(t(d.enlace), t(d.clave)) : await entrar(t(d.clave));
      return fallo ? no(fallo, 401) : si();
    }
    if (accion === "salir") {
      await salir();
      return si();
    }
    if (accion !== "carta") return no("No existe.", 404);
    if ((await situacion()) !== "dentro") return no("La sesión ha caducado. Vuelve a entrar.", 401);

    const c = d as unknown as Cambio;
    if (!TIPOS.includes(c.tipo) || typeof c.id !== "string" || ("datos" in c && (typeof c.datos !== "object" || !c.datos)) || (!("datos" in c) && c.tipo !== "quitar" && c.tipo !== "reponer")) return no("Petición no válida.");
    return si(componer(await cambiarCarta(c)));
  } catch (e) {
    if (e instanceof NoVale) return no(e.message);
    console.error("Panel de la carta:", e);
    return no(e instanceof Pisado ? "Otra persona está guardando a la vez. Prueba otra vez." : "No se ha podido guardar. Prueba otra vez en un momento.", 503);
  }
}
