import { NextResponse } from "next/server";
import { cartaActual } from "@/lib/servidor/almacen";

// Se sirve desde la caché y se rehace cuando el panel guarda un cambio
export const dynamic = "force-static";
export const revalidate = 300;

/** La carta tal como está ahora. La consultan las webs abiertas para ponerse al día */
export async function GET() {
  return NextResponse.json(await cartaActual());
}
