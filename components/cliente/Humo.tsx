"use client";
import { useEffect, useRef } from "react";

interface Props {
  /** Punto del que sale el humo, en píxeles dentro del lienzo */
  origen: (ancho: number, alto: number) => [number, number];
  /** Cambia de valor para soltar una bocanada */
  bocanada?: number;
  cantidad?: number;
  className?: string;
}

interface Voluta { x: number; y: number; vx: number; vy: number; r: number; crece: number; vida: number; dura: number; giro: number; fase: number; tinta: number }

/** Humo ligero: pocas volutas ya dibujadas, a media resolución y solo mientras se ve */
export function Humo({ origen, bocanada = 0, cantidad = 46, className = "" }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const origenRef = useRef(origen);
  origenRef.current = origen;
  const soltar = useRef<() => void>(() => {});

  useEffect(() => {
    const c = ref.current;
    const g = c?.getContext("2d");
    if (!c || !g) return;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Una voluta base: varias manchas suaves juntas para que no parezca un círculo
    const S = 160;
    const sello = document.createElement("canvas");
    sello.width = sello.height = S;
    const s = sello.getContext("2d")!;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const d = i === 0 ? 0 : 26;
      const px = S / 2 + Math.cos(a) * d;
      const py = S / 2 + Math.sin(a) * d * 0.8;
      const gr = s.createRadialGradient(px, py, 0, px, py, 46);
      gr.addColorStop(0, "rgba(214,220,232,0.085)");
      gr.addColorStop(1, "rgba(222,226,236,0)");
      s.fillStyle = gr;
      s.fillRect(0, 0, S, S);
    }

    let w = 0;
    let h = 0;
    let cuadro = 0;
    let visible = true;
    let ultimo = 0;
    const l: Voluta[] = [];

    const nacer = (fuerte = false, vida = 0): Voluta => {
      const [x, y] = origenRef.current(w, h);
      const esc = Math.max(0.7, Math.min(1.5, h / 800));
      return {
        x: x + (Math.random() - 0.5) * (fuerte ? w * 0.7 : 8 * esc),
        y,
        vx: (Math.random() - 0.5) * (fuerte ? 90 : 14) - (fuerte ? 0 : 9),
        vy: -(fuerte ? 50 + Math.random() * 90 : 16 + Math.random() * 20) * esc,
        r: (fuerte ? 40 : 11) * esc,
        crece: (fuerte ? 70 : 11 + Math.random() * 12) * esc,
        vida,
        dura: fuerte ? 2.4 + Math.random() * 1.6 : 6.5 + Math.random() * 4,
        giro: Math.random() * 6.28,
        fase: Math.random() * 6.28,
        tinta: fuerte ? 0.45 : 0.9,
      };
    };

    const medir = () => {
      const r = c.getBoundingClientRect();
      w = r.width;
      h = r.height;
      c.width = Math.max(1, Math.round(w / 2));
      c.height = Math.max(1, Math.round(h / 2));
    };

    const avanzar = (dt: number) => {
      for (let i = l.length - 1; i >= 0; i--) {
        const p = l[i];
        p.vida += dt;
        const k = p.vida / p.dura;
        if (k >= 1) {
          if (l.length > cantidad) l.splice(i, 1);
          else l[i] = nacer();
          continue;
        }
        p.x += (p.vx + Math.sin(p.vida * 0.9 + p.fase) * 60 * k) * dt;
        p.y += p.vy * dt * (1 - k * 0.45);
        p.r += p.crece * dt;
        p.giro += 0.12 * dt;
      }
    };

    const pintar = () => {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, c.width, c.height);
      for (const p of l) {
        const k = p.vida / p.dura;
        g.globalAlpha = Math.min(1, k / 0.05) * (1 - k) ** 1.4 * p.tinta;
        g.setTransform(0.5, 0, 0, 0.5, p.x / 2, p.y / 2);
        g.rotate(p.giro);
        g.drawImage(sello, -p.r, -p.r, p.r * 2, p.r * 2);
      }
    };

    medir();
    for (let i = 0; i < cantidad; i++) l.push(nacer());
    // Arranca con el humo ya repartido, no desde cero
    l.forEach((p, i) => {
      const t = (i / cantidad) * p.dura * 0.95;
      for (let j = 0; j < 40; j++) {
        p.vida += t / 40;
        p.y += p.vy * (t / 40) * (1 - (p.vida / p.dura) * 0.45);
        p.x += p.vx * (t / 40);
        p.r += p.crece * (t / 40);
      }
    });
    pintar();

    const paso = (t: number) => {
      const dt = Math.min(0.05, (t - (ultimo || t)) / 1000);
      ultimo = t;
      avanzar(dt);
      pintar();
      // Sin volutas no hay nada que animar: se para hasta la próxima bocanada
      if (l.length) cuadro = requestAnimationFrame(paso);
    };
    const arrancar = () => {
      cancelAnimationFrame(cuadro);
      ultimo = 0;
      if (!quieto && visible && !document.hidden) cuadro = requestAnimationFrame(paso);
    };
    soltar.current = () => {
      if (quieto) return;
      for (let i = 0; i < 34; i++) l.push(nacer(true));
      arrancar();
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      arrancar();
    });
    const ro = new ResizeObserver(() => {
      medir();
      pintar();
    });
    io.observe(c);
    ro.observe(c);
    document.addEventListener("visibilitychange", arrancar);
    return () => {
      cancelAnimationFrame(cuadro);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", arrancar);
    };
  }, [cantidad]);

  useEffect(() => {
    if (bocanada) soltar.current();
  }, [bocanada]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 size-full opacity-60 ${className}`} />;
}
