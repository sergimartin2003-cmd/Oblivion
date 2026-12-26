import type { Metadata } from "next";
import { Acceso } from "@/components/admin/Acceso";
import { Admin } from "@/components/admin/Admin";
import { MenuProvider } from "@/context/MenuProvider";
import { situacion } from "@/lib/servidor/acceso";
import { cartaActual } from "@/lib/servidor/almacen";

export const metadata: Metadata = { title: "Carta · Oblivion Lounge", robots: { index: false, follow: false } };

// Mira la sesión en cada visita: esta página no se guarda nunca en la caché
export const dynamic = "force-dynamic";

/** Panel de la carta. No se enlaza desde ningún sitio y pide contraseña */
export default async function PaginaAdmin() {
  const s = await situacion();
  if (s !== "dentro") return <Acceso situacion={s} />;
  return (
    <MenuProvider inicial={await cartaActual()}>
      <Admin />
    </MenuProvider>
  );
}
