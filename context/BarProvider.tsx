"use client";
import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { almacen, turnoDemo } from "@/lib/store";
import { uid } from "@/lib/formato";
import { LOCAL } from "@/lib/local";
import type { EstadoBar, EstadoPedido, Linea, Mezcla, Reserva, TipoAviso } from "@/lib/tipos";

const acciones = {
  enviarPedido(mesa: number, lineas: Linea[], nota: string, propina: number) {
    const ya = Date.now();
    almacen.cambiar((e) => ({
      ...e,
      contador: e.contador + 1,
      pedidos: [
        { id: uid(), numero: e.contador + 1, mesa, lineas, nota, propina, estado: "recibido", creado: ya, actualizado: ya, cerrado: false },
        ...e.pedidos,
      ],
    }));
  },
  moverPedido(id: string, estado: EstadoPedido) {
    almacen.cambiar((e) => ({
      ...e,
      pedidos: e.pedidos.map((p) => (p.id === id ? { ...p, estado, actualizado: Date.now() } : p)),
    }));
  },
  /** Un aviso por tipo y mesa: pulsar diez veces no llena el panel */
  avisar(mesa: number, tipo: TipoAviso) {
    almacen.cambiar((e) =>
      e.avisos.some((a) => a.mesa === mesa && a.tipo === tipo && !a.atendido)
        ? e
        : { ...e, avisos: [{ id: uid(), mesa, tipo, creado: Date.now(), atendido: null }, ...e.avisos] },
    );
  },
  atender(id: string) {
    almacen.cambiar((e) => ({
      ...e,
      avisos: e.avisos.map((a) => (a.id === id ? { ...a, atendido: Date.now() } : a)),
    }));
  },
  girar(mesa: number | null, mezcla: Mezcla) {
    almacen.cambiar((e) => ({
      ...e,
      tiradas: [{ id: uid(), mesa, mezcla, creado: Date.now() }, ...e.tiradas].slice(0, 20),
    }));
  },
  reservar(r: Omit<Reserva, "id" | "estado" | "creado">) {
    const id = uid();
    almacen.cambiar((e) => ({
      ...e,
      reservas: [{ ...r, id, estado: "pendiente", creado: Date.now() }, ...e.reservas],
    }));
    return id;
  },
  resolverReserva(id: string, estado: Reserva["estado"]) {
    almacen.cambiar((e) => ({ ...e, reservas: e.reservas.map((r) => (r.id === id ? { ...r, estado } : r)) }));
  },
  marcarMesa(mesa: number, ocupada: boolean) {
    almacen.cambiar((e) => ({
      ...e,
      ocupadas: ocupada ? [...new Set([...e.ocupadas, mesa])] : e.ocupadas.filter((m) => m !== mesa),
    }));
  },
  /** Cobrada: se archivan sus pedidos y avisos y la mesa vuelve a estar libre */
  cerrarMesa(mesa: number) {
    almacen.cambiar((e) => ({
      ...e,
      ocupadas: e.ocupadas.filter((m) => m !== mesa),
      pedidos: e.pedidos.map((p) => (p.mesa === mesa ? { ...p, estado: "entregado", cerrado: true } : p)),
      avisos: e.avisos.map((a) => (a.mesa === mesa && !a.atendido ? { ...a, atendido: Date.now() } : a)),
    }));
  },
  reiniciar() {
    almacen.cambiar(() => turnoDemo());
  },
};

interface Valor {
  estado: EstadoBar;
  listo: boolean;
  libres: number;
  ocupadas: Set<number>;
  hacer: typeof acciones;
}

const Ctx = createContext<Valor | null>(null);

export function BarProvider({ children }: { children: ReactNode }) {
  const estado = useSyncExternalStore(almacen.suscribir, almacen.ver, almacen.verServidor);
  const valor = useMemo<Valor>(() => {
    const ocupadas = new Set([...estado.ocupadas, ...estado.pedidos.filter((p) => !p.cerrado).map((p) => p.mesa)]);
    return { estado, listo: estado.turno > 0, ocupadas, libres: Math.max(0, LOCAL.mesas - ocupadas.size), hacer: acciones };
  }, [estado]);
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useBar() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useBar necesita <BarProvider>");
  return v;
}
