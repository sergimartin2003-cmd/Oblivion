import Image from "next/image";
import { Cinta } from "@/components/ui/Cinta";
import { BASES, FINALES, TOQUES } from "@/lib/ruleta";

const FOTOS = ["violeta", "hielo", "oro", "cazoletas", "tallado", "duo", "batido-macro", "trio"];

/** Los sabores de la ruleta pasando de largo, con fotos entre medias */
export function Sabores() {
  const filas = [BASES.slice(0, 8), [...TOQUES.slice(0, 5), ...FINALES.slice(0, 3)]];
  return (
    <div className="relative z-10 -mt-6 space-y-2 overflow-hidden pb-6 md:space-y-4" aria-hidden>
      {filas.map((fila, f) => (
        <Cinta key={f} velocidad={f ? -1.1 : 1.1}>
          {fila.map((s, i) => (
            <span key={s.nombre} className="flex items-center">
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
