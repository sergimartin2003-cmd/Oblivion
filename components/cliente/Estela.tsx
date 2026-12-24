"use client";
import { useEffect, useRef } from "react";

/** Estela de humo que deja el cursor, y una bocanada al tocar la pantalla. Parado no gasta nada */
export function Estela() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const g = c?.getContext("2d");
    if (!c || !g || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const S = 96;
    const sello = document.createElement("canvas");
    sello.width = sello.height = S;
    const s = sello.getContext("2d")!;
    const gr = s.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    gr.addColorStop(0, "rgba(220,226,238,0.30)");
    gr.addColorStop(0.5, "rgba(220,226,238,0.10)");
    gr.addColorStop(1, "rgba(220,226,238,0)");
    s.fillStyle = gr;
    s.fillRect(0, 0, S, S);

    const l: { x: number; y: number; vx: number; vy: number; r: number; t: number; d: number }[] = [];
    let cuadro = 0;
    let ultimo = 0;
    let ax = 0;
    let ay = 0;
    const medir = () => {
      c.width = Math.round(innerWidth / 2);
      c.height = Math.round(innerHeight / 2);
    };
    const paso = (t: number) => {
      const dt = Math.min(0.05, (t - (ultimo || t)) / 1000);
      ultimo = t;
      g.clearRect(0, 0, c.width, c.height);
      for (let i = l.length - 1; i >= 0; i--) {
        const p = l[i];
        p.t += dt;
        const k = p.t / p.d;
        if (k >= 1) {
          l.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += 26 * dt;
        g.globalAlpha = (1 - k) ** 1.6 * 0.7;
        g.drawImage(sello, (p.x - p.r) / 2, (p.y - p.r) / 2, p.r, p.r);
      }
      cuadro = l.length ? requestAnimationFrame(paso) : 0;
    };
    const soltar = (x: number, y: number, n: number, fuerza: number) => {
      for (let i = 0; i < n && l.length < 90; i++)
        l.push({ x, y, vx: (Math.random() - 0.5) * fuerza, vy: -16 - Math.random() * fuerza * 0.7, r: 7 + Math.random() * 9, t: 0, d: 0.9 + Math.random() * 0.9 });
      if (!cuadro) {
        ultimo = 0;
        cuadro = requestAnimationFrame(paso);
      }
    };
    const mover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const d = Math.hypot(e.clientX - ax, e.clientY - ay);
      if (d < 14) return;
      ax = e.clientX;
      ay = e.clientY;
      soltar(ax, ay, 1, 16);
    };
    const tocar = (e: PointerEvent) => soltar(e.clientX, e.clientY, e.pointerType === "mouse" ? 7 : 10, 60);
    medir();
    addEventListener("resize", medir);
    addEventListener("pointermove", mover, { passive: true });
    addEventListener("pointerdown", tocar, { passive: true });
    return () => {
      cancelAnimationFrame(cuadro);
      removeEventListener("resize", medir);
      removeEventListener("pointermove", mover);
      removeEventListener("pointerdown", tocar);
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[55] size-full" />;
}
