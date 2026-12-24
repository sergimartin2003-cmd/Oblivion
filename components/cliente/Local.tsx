import Image from "next/image";
import Link from "next/link";
import { HORARIO_TEXTO, LOCAL } from "@/lib/local";

export function Local() {
  return (
    <section id="local" className="relative mx-auto max-w-[88rem] scroll-mt-20 px-5 pb-10 pt-16 sm:px-10 md:pt-24">
      <h2 className="titular max-w-[14ch] text-[clamp(2.9rem,12vw,6rem)]">
        Tres salas para perder <em className="text-oro-claro">la hora.</em>
      </h2>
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
          <div className="relative row-span-2 aspect-[2/3] overflow-hidden rounded-2xl">
            <Image src="/fotos/batidos.webp" alt="Batidos con nata y gofres sobre la mesa, con la pared de relieve iluminada en azul" fill sizes="(min-width: 768px) 28vw, 52vw" className="object-cover" />
          </div>
          <div className="relative overflow-hidden rounded-2xl">
            <Image src="/fotos/margarita.webp" alt="Margarita recién servida en barra" fill sizes="(min-width: 768px) 22vw, 42vw" className="object-cover" />
          </div>
          <div className="relative overflow-hidden rounded-2xl">
            <Image src="/fotos/shisha-gofre.webp" alt="Cachimba con gofre y nata en un reservado" fill sizes="(min-width: 768px) 22vw, 42vw" className="object-cover object-[60%_50%]" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function Pie() {
  return (
    <footer className="mx-auto max-w-[88rem] px-5 pb-36 pt-16 sm:px-10">
      <p className="titular select-none text-center text-[clamp(4rem,21.5vw,20rem)] leading-[0.8] text-ceniza" aria-hidden>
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
