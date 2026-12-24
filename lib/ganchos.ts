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

const consulta = "(prefers-reduced-motion: reduce)";
const escuchar = (f: () => void) => {
  const m = matchMedia(consulta);
  m.addEventListener("change", f);
  return () => m.removeEventListener("change", f);
};

/** «Reducir movimiento» del sistema. En el servidor siempre es false, para que la primera pintada coincida */
export const useCalma = () => useSyncExternalStore(escuchar, () => matchMedia(consulta).matches, () => false);
