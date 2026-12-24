"use client";
import { useEffect, useState, useSyncExternalStore } from "react";

/** Hora actual que se refresca sola. null hasta que carga el navegador, para no descuadrar con el servidor */
export function useAhora(cada = 1000) {
  const [t, setT] = useState<number | null>(null);
  useEffect(() => {
    setT(Date.now());
    const i = setInterval(() => setT(Date.now()), cada);
    return () => clearInterval(i);
  }, [cada]);
  return t;
}

/** ¿Se está viendo la sección con ese id? */
export function useSeccion(id: string) {
  const [dentro, setDentro] = useState(false);
  useEffect(() => {
    const e = document.getElementById(id);
    if (!e) return;
    const o = new IntersectionObserver(([x]) => setDentro(x.isIntersecting), { rootMargin: "-35% 0px -35% 0px" });
    o.observe(e);
    return () => o.disconnect();
  }, [id]);
  return dentro;
}

const consulta = "(prefers-reduced-motion: reduce)";
const escuchar = (f: () => void) => {
  const m = matchMedia(consulta);
  m.addEventListener("change", f);
  return () => m.removeEventListener("change", f);
};

/** «Reducir movimiento» del sistema. En el servidor siempre es false, para que la primera pintada coincida */
export const useCalma = () => useSyncExternalStore(escuchar, () => matchMedia(consulta).matches, () => false);
