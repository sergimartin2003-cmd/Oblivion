import type { CSSProperties } from "react";

/** Chispas de carbón. Posiciones fijas y solo CSS, así no cuestan nada */
const FIJAS = Array.from({ length: 18 }, (_, i) => {
  const a = (i * 137.5) % 360;
  return { x: (i * 61.8 + 7) % 100, d: (i * 1.37) % 9, t: 7 + ((i * 2.3) % 6), s: 2 + (i % 3), dx: Math.round(Math.cos(a) * 60), dy: Math.round(-90 - ((i * 43) % 130)), gx: Math.round(Math.cos((a * Math.PI) / 180) * (110 + ((i * 29) % 90))) };
});

/** subir = flotan sin parar por la sección. estallar = una sola vez, desde el centro */
export function Chispas({ modo = "subir", className = "" }: { modo?: "subir" | "estallar"; className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {FIJAS.map((c, i) => (
        <span
          key={i}
          className={modo === "subir" ? "chispa" : "chispa-estalla"}
          style={{ "--dx": `${modo === "subir" ? c.dx : c.gx}px`, "--dy": `${c.dy}px`, width: c.s, height: c.s, left: modo === "subir" ? `${c.x}%` : "50%", animationDelay: modo === "subir" ? `-${c.d}s` : `${(i % 5) * 0.03}s`, animationDuration: modo === "subir" ? `${c.t}s` : undefined } as CSSProperties}
        />
      ))}
    </div>
  );
}
