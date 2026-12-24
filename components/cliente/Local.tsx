import Link from "next/link";
import { FotoViva } from "@/components/ui/FotoViva";
import { TituloHumo } from "@/components/ui/TituloHumo";
import { HORARIO_TEXTO, LOCAL } from "@/lib/local";
import { PENDIENTE } from "@/lib/pendiente";

export function Local() {
  return (
    <section id="local" className="relative mx-auto max-w-[88rem] scroll-mt-20 px-5 pb-10 pt-16 sm:px-10 md:pt-24">
      <TituloHumo texto={`${PENDIENTE} para perder *la hora.*`} className="max-w-[16ch] text-[clamp(2.9rem,12vw,6rem)]" />
      <div className="mt-10 grid gap-10 md:grid-cols-[1fr_1.1fr] md:gap-16">
        <dl className="grid content-start gap-8 text-[15px] sm:grid-cols-2 md:grid-cols-1">
          <div>
            <dt className="mb-3 font-semibold">Horario</dt>
            {HORARIO_TEXTO.map((h) => (
              <dd key={h.dias} className="flex justify-between gap-6 border-b border-linea py-2.5 text-hueso/80">
                <span>{h.dias}</span>
                <span className="tabular-nums">{h.horas}</span>
              </dd>
            ))}
          </div>
          <div>
            <dt className="mb-3 font-semibold">Dónde</dt>
            <dd className="leading-relaxed text-hueso/80">
              {LOCAL.direccion}
              <br />
              {LOCAL.poblacion}
            </dd>
            <dd className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-oro-claro">
              <a className="py-2 underline-offset-4 hover:underline" href={LOCAL.mapa} target="_blank" rel="noreferrer">Cómo llegar</a>
              <a className="py-2 underline-offset-4 hover:underline" href={`tel:${LOCAL.telefonoEnlace}`}>{LOCAL.telefono}</a>
              <a className="py-2 underline-offset-4 hover:underline" href={LOCAL.instagram} target="_blank" rel="noreferrer">Instagram</a>
            </dd>
          </div>
        </dl>
        <div className="grid grid-cols-[1.25fr_1fr] gap-3">
          <FotoViva fotos={["/fotos/batidos.webp", "/fotos/shisha-gofre.webp", "/fotos/trio.webp"]} alt="Mesas de Oblivion con batidos, gofres y cachimbas" sizes="(min-width: 768px) 28vw, 52vw" className="row-span-2 aspect-[2/3] rounded-2xl" />
          <FotoViva fotos={["/fotos/margarita.webp", "/fotos/chorro.webp", "/fotos/barra.webp"]} alt="Cócteles recién servidos en la barra" sizes="(min-width: 768px) 22vw, 42vw" desfase={1200} className="rounded-2xl" />
          <FotoViva fotos={["/fotos/sala.webp", "/fotos/relieve.webp", "/fotos/tarta.webp"]} alt="Sala de Oblivion y pared de relieve con luz turquesa" sizes="(min-width: 768px) 22vw, 42vw" desfase={2400} className="rounded-2xl" />
        </div>
      </div>
    </section>
  );
}

export function Pie() {
  return (
    <footer className="mx-auto max-w-[88rem] px-5 pb-36 pt-16 sm:px-10">
      <p className="titular select-none text-center text-[clamp(4rem,21.5vw,20rem)] leading-[0.9] reflejo" aria-hidden>
        Oblivion
      </p>
      <div className="mt-10 flex flex-col gap-4 border-t border-linea pt-6 text-xs leading-relaxed text-niebla md:flex-row md:items-end md:justify-between">
        <div className="max-w-[60ch] space-y-2">
          {LOCAL.demo && <p className="text-led">Propuesta de diseño para Oblivion Lounge. Es una demostración: los pedidos y las reservas no llegan al bar.</p>}
          <p>
          Prohibida la venta de alcohol y tabaco a menores de 18 años. Fumar en cachimba perjudica tu salud y la de quienes tienes cerca. Bebe con cabeza.
          </p>
        </div>
        <Link href="/panel" className="py-2 underline-offset-4 hover:text-hueso hover:underline">
          Acceso del personal
        </Link>
      </div>
    </footer>
  );
}
