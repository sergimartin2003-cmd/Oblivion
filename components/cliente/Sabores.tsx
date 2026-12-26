"use client";
import Image from "next/image";
import { Cinta } from "@/components/ui/Cinta";
import { useMenu } from "@/context/MenuProvider";
import { saboresDe } from "@/lib/menu";
import type { Sabor } from "@/lib/tipos";

const FOTOS = ["violeta", "hielo", "oro", "cazoletas", "tallado", "duo", "batido-macro", "trio"];

/** Unos cuantos repartidos por toda la lista, para que se vea la variedad */
const repartidos = (l: Sabor[], n: number) => (l.length <= n ? l : Array.from({ length: n }, (_, i) => l[Math.floor((i * l.length) / n)]));

/** Sabores de la carta pasando de largo, con fotos entre medias: arriba rubios y abajo negros */
export function Sabores() {
  const { menu } = useMenu();
  const filas = [repartidos(saboresDe(menu, "rubio"), 9), repartidos(saboresDe(menu, "negro"), 8)].filter((f) => f.length);
  return (
    <div className="relative z-10 -mt-6 space-y-2 overflow-hidden pb-6 md:space-y-4" aria-hidden>
      {filas.map((fila, f) => (
        <Cinta key={f} velocidad={f ? -1.1 : 1.1}>
          {fila.map((s, i) => (
            <span key={i} className="flex items-center">
              <span className={`titular whitespace-nowrap px-[0.18em] pb-[0.12em] text-[clamp(3rem,11vw,8rem)] leading-[1.05] ${f ? "contorno italic" : "text-hueso"}`}>{s.nombre}</span>
              {i % 2 === f && (
                <span className="relative mx-2 block h-[clamp(2.6rem,8.5vw,6.2rem)] w-[clamp(4.6rem,16vw,12rem)] shrink-0 overflow-hidden rounded-full md:mx-5">
                  <Image src={`/fotos/${FOTOS[(i + f * 4) % FOTOS.length]}.webp`} alt="" fill sizes="200px" className="deriva object-cover" style={{ animationDelay: `-${i * 1.7}s` }} />
                </span>
              )}
            </span>
          ))}
        </Cinta>
      ))}
    </div>
  );
}
