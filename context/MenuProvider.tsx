"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Menu } from "@/lib/tipos";

/** Cada cuánto mira si el bar ha cambiado algo. Solo con la web a la vista */
const CADA = 8000;
const CANAL = "oblivion:carta";

interface Valor {
  menu: Menu;
  /** Lo usa el panel al guardar: avisa también a las demás pestañas */
  publicar: (m: Menu) => void;
  /** Vuelve a pedir la carta y la da por buena aunque no sea más nueva */
  recargar: () => Promise<void>;
  /** Cambio que se enseña ya, mientras se guarda */
  adelantar: (f: (m: Menu) => Menu) => void;
}

const Ctx = createContext<Valor | null>(null);

const pedir = async (): Promise<Menu | null> => {
  try {
    const r = await fetch("/api/carta", { cache: "no-store" });
    return r.ok ? ((await r.json()) as Menu) : null;
  } catch {
    // Sin conexión: se queda con lo que hay
    return null;
  }
};

/** La carta viva: empieza con la que trae la página y se pone al día sola */
export function MenuProvider({ inicial, children }: { inicial: Menu; children: ReactNode }) {
  const [menu, setMenu] = useState(inicial);
  const canal = useRef<BroadcastChannel | null>(null);
  const recibir = useCallback((m: Menu | null) => m && setMenu((a) => (m.rev > a.rev ? m : a)), []);

  useEffect(() => {
    const mirar = () => {
      if (document.visibilityState === "visible") pedir().then(recibir);
    };
    mirar();
    const reloj = setInterval(mirar, CADA);
    document.addEventListener("visibilitychange", mirar);
    if ("BroadcastChannel" in window) {
      canal.current = new BroadcastChannel(CANAL);
      canal.current.onmessage = (e) => recibir(e.data as Menu);
    }
    return () => {
      clearInterval(reloj);
      document.removeEventListener("visibilitychange", mirar);
      canal.current?.close();
    };
  }, [recibir]);

  const valor = useMemo<Valor>(
    () => ({
      menu,
      publicar: (m) => {
        recibir(m);
        canal.current?.postMessage(m);
      },
      recargar: async () => {
        const m = await pedir();
        if (m) setMenu(m);
      },
      adelantar: setMenu,
    }),
    [menu, recibir],
  );
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useMenu() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useMenu necesita <MenuProvider>");
  return v;
}
