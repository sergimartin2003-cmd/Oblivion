"use client";
import { useEffect, useState } from "react";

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
