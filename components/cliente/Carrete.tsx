"use client";
import { motion, useMotionTemplate, type MotionValue } from "framer-motion";

export const CARAS = 12;
export const PASO = 360 / CARAS;
const ALTO = 74;
const RADIO = Math.round(ALTO / 2 / Math.tan(Math.PI / CARAS));

/** Un cilindro de doce caras que gira en 3D. El ángulo lo manda la ruleta */
export function Carrete({ caras, angulo, girando, elegida }: {
  caras: string[];
  angulo: MotionValue<number>;
  girando: boolean;
  elegida: number | null;
}) {
  const transform = useMotionTemplate`translateZ(${-RADIO}px) rotateX(${angulo}deg)`;
  return (
    <div className="ventana relative h-[196px] sm:h-[212px] flex-1 overflow-hidden [perspective:760px]">
      <motion.div className={`tambor absolute inset-x-0 top-1/2 ${girando ? "girando" : ""}`} style={{ transform, height: 0 }}>
        {caras.map((n, i) => (
          <div
            key={i}
            className="cara absolute inset-x-0 grid place-items-center px-1.5 text-center"
            style={{ height: ALTO, top: -ALTO / 2, transform: `rotateX(${i * PASO}deg) translateZ(${RADIO}px)` }}
          >
            <span
              className={`text-balance text-[15px] font-semibold leading-tight transition-colors duration-300 sm:text-lg ${
                elegida === i ? "text-oro-claro" : "text-hueso/80"
              }`}
            >
              {n}
            </span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
