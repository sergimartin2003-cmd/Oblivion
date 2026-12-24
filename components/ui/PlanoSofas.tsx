"use client";
import { animate, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { PENDIENTE } from "@/lib/pendiente";
import { nombreSofa, PLANO, sala as verSala, SALAS, SOFAS, type SalaId, type Sofa } from "@/lib/sofas";

export type EstadoSofa = "libre" | "ocupado" | "pequeno";

interface Props {
  estadoDe: (s: Sofa) => EstadoSofa;
  elegido: number | null;
  elegir: (n: number) => void;
  /** Sala a la que se acerca el plano. null = todo el local */
  zoom?: SalaId | null;
  className?: string;
}

const ESTADO: Record<EstadoSofa, string> = { libre: "libre", ocupado: "ocupado", pequeno: "se queda pequeño" };

/** Plano del local. Cada sofá es un botón: se puede tocar o recorrer con el teclado */
export function PlanoSofas({ estadoDe, elegido, elegir, zoom = null, className = "" }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const vista = useRef([0, 0, PLANO.ancho, PLANO.alto]);

  useEffect(() => {
    const [x, y, w, h] = zoom ? verSala(zoom).caja : [0, 0, PLANO.ancho, PLANO.alto];
    const m = zoom ? 10 : 0;
    const desde = [...vista.current];
    const hasta = [x - m, y - m, w + m * 2, h + m * 2];
    const c = animate(0, 1, {
      duration: 0.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (k) => {
        vista.current = desde.map((d, i) => d + (hasta[i] - d) * k);
        svg.current?.setAttribute("viewBox", vista.current.map((n) => n.toFixed(1)).join(" "));
      },
    });
    return () => c.stop();
  }, [zoom]);

  return (
    <svg ref={svg} viewBox={`0 0 ${PLANO.ancho} ${PLANO.alto}`} className={`block w-full touch-manipulation select-none ${className}`} role="group" aria-label="Plano del local">
      <defs>
        <pattern id="rayas" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="10" height="10" fill="var(--color-carbon)" />
          <rect width="4" height="10" fill="var(--color-linea)" />
        </pattern>
      </defs>
      {SALAS.map((s) => (
        <g key={s.id}>
          <rect x={s.caja[0]} y={s.caja[1]} width={s.caja[2]} height={s.caja[3]} rx="22" fill="rgb(255 255 255 / 0.018)" stroke="var(--color-linea)" strokeDasharray={s.id === "terraza" ? "7 7" : undefined} />
          <text x={s.caja[0] + 24} y={s.caja[1] + 33} fill="var(--color-niebla)" fontWeight="600" className={zoom ? "text-[19px]" : "text-[27px] sm:text-[19px]"}>{s.nombre}<tspan className={zoom ? "" : "max-sm:hidden"} dx="10" fill="var(--color-oro)">{s.detalle}</tspan></text>
        </g>
      ))}
      <g aria-hidden>
        <rect x="150" y="178" width="322" height="28" rx="14" fill="var(--color-ceniza)" stroke="var(--color-linea)" />
        <text x="311" y="198" textAnchor="middle" fill="var(--color-niebla)" fontSize="15">{`Barra: ${PENDIENTE}`}</text>
      </g>
      {SOFAS.map((s, i) => (
        <Mueble key={s.n} s={s} i={i} estado={estadoDe(s)} elegido={elegido === s.n} elegir={elegir} lejos={!zoom} />
      ))}
    </svg>
  );
}

function Mueble({ s, i, estado, elegido, elegir, lejos }: { lejos: boolean; s: Sofa; i: number; estado: EstadoSofa; elegido: boolean; elegir: (n: number) => void }) {
  const libre = estado === "libre";
  const taburetes = s.plazas ?? 5;
  const tela = elegido ? "var(--color-oro)" : libre ? "color-mix(in srgb, var(--color-oro) 20%, var(--color-carbon))" : "url(#rayas)";
  const borde = elegido ? "var(--color-oro-claro)" : libre ? "var(--color-oro)" : "var(--color-linea)";
  const tinta = elegido ? "var(--color-obsidiana)" : libre ? "var(--color-hueso)" : "var(--color-niebla)";
  const cx = s.x + s.ancho / 2;
  const cy = s.y + s.alto / 2;
  const abajo = s.respaldo === "abajo";
  const grosor = 24;
  // Sofá en U visto desde arriba, con la mesa delante
  const u = `M${s.x} ${s.y + s.alto} V${s.y + 16} a16 16 0 0 1 16 -16 H${s.x + s.ancho - 16} a16 16 0 0 1 16 16 V${s.y + s.alto} h-${grosor} V${s.y + grosor + 8} a8 8 0 0 0 -8 -8 H${s.x + grosor + 8} a8 8 0 0 0 -8 8 V${s.y + s.alto} Z`;
  return (
    <motion.g
      role="button"
      tabIndex={libre ? 0 : -1}
      aria-disabled={!libre}
      aria-pressed={elegido}
      aria-label={`${nombreSofa(s.n)}${s.plazas ? `, ${s.plazas} plazas` : ""}, ${ESTADO[estado]}`}
      className={`outline-none ${libre ? "group cursor-pointer" : "cursor-not-allowed"}`}
      initial={{ opacity: 0, scale: 0.7 }}
      whileInView={{ opacity: estado === "pequeno" ? 0.4 : 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: i * 0.035, ease: [0.16, 1, 0.3, 1] }}
      whileHover={libre ? { scale: 1.05 } : undefined}
      whileTap={libre ? { scale: 0.96 } : undefined}
      style={{ transformBox: "fill-box", transformOrigin: "center" }}
      onClick={() => libre && elegir(s.n)}
      onKeyDown={(e) => {
        if (libre && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          elegir(s.n);
        }
      }}
    >
      <rect x={s.x - 5} y={s.y - 5} width={s.ancho + 10} height={s.alto + 10} rx="22" fill="transparent" className="stroke-transparent group-focus-visible:stroke-oro-claro" strokeWidth="3" />
      {s.respaldo === "redonda" ? (
        <>
          {Array.from({ length: taburetes }, (_, k) => {
            const a = (k / taburetes) * Math.PI * 2 - Math.PI / 2;
            return <circle key={k} cx={cx + Math.cos(a) * 47} cy={cy + Math.sin(a) * 47} r="13" fill={tela} stroke={borde} strokeWidth="1.5" className="transition-[fill] duration-300" />;
          })}
          <circle cx={cx} cy={cy} r="33" fill="var(--color-obsidiana)" stroke={borde} strokeWidth="1.5" />
        </>
      ) : (
        <g transform={abajo ? `rotate(180 ${cx} ${cy})` : undefined}>
          <path d={u} fill={tela} stroke={borde} strokeWidth="1.5" className="transition-[fill] duration-300" />
          <rect x={s.x + grosor + 10} y={s.y + grosor + 12} width={s.ancho - grosor * 2 - 20} height={s.alto - grosor - 14} rx="10" fill="var(--color-obsidiana)" stroke={borde} strokeOpacity="0.5" />
        </g>
      )}
      {libre && !elegido && <circle cx={s.x + s.ancho - 12} cy={abajo ? s.y + s.alto - 12 : s.y + 12} r="4.5" fill="var(--color-led)" className={s.respaldo === "redonda" ? "hidden" : "latido"} />}
      <text x={cx} y={cy + (s.plazas === null ? (s.respaldo === "redonda" ? 9 : abajo ? -8 : 26) : s.respaldo === "redonda" ? 2 : abajo ? -8 : 20)} textAnchor="middle" fill={elegido ? "var(--color-oro-claro)" : tinta} fontWeight="800" className={lejos ? "text-[38px] sm:text-[26px]" : "text-[26px]"}>{s.n}</text>
      {s.plazas !== null && (
        <text x={cx} y={cy + (s.respaldo === "redonda" ? 19 : abajo ? 9 : 37)} textAnchor="middle" fill="var(--color-niebla)" fontSize={s.respaldo === "redonda" ? 12 : 13.5} className={lejos ? "max-sm:hidden" : ""}>{s.plazas} {s.respaldo === "redonda" ? "pl." : "plazas"}</text>
      )}
    </motion.g>
  );
}
