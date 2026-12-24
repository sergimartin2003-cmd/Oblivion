"use client";
import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { choque, ocupa } from "@/lib/reservas";
import { almacen, turnoDemo, turnoVacio } from "@/lib/store";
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
  /** Devuelve el id, o null si alguien acaba de quedarse ese sofá a esa hora */
  reservar(r: Omit<Reserva, "id" | "creado">) {
    const id = uid();
    let hecha = false;
    almacen.cambiar((e) => {
      if (choque(e.reservas, r)) return e;
      hecha = true;
      return { ...e, reservas: [...e.reservas, { ...r, id, creado: Date.now() }] };
    });
    return hecha ? id : null;
  },
  /** Cambia lo que haga falta. false si el nuevo hueco está ocupado */
  cambiarReserva(id: string, parche: Partial<Omit<Reserva, "id">>) {
    let hecho = false;
    almacen.cambiar((e) => {
      const antes = e.reservas.find((r) => r.id === id);
      if (!antes) return e;
      const despues = { ...antes, ...parche };
      if (ocupa(despues) && choque(e.reservas, despues, id)) return e;
      hecho = true;
      // Sentar a la gente ocupa la mesa en el panel de comandas, y al irse la libera
      const libres = antes.estado === "sentada" ? e.ocupadas.filter((m) => m !== antes.sofa) : e.ocupadas;
      return {
        ...e,
        reservas: e.reservas.map((r) => (r.id === id ? despues : r)),
        ocupadas: despues.estado === "sentada" ? [...new Set([...libres, despues.sofa])] : libres,
      };
    });
    return hecho;
  },
  borrarReserva(id: string) {
    almacen.cambiar((e) => ({ ...e, reservas: e.reservas.filter((r) => r.id !== id) }));
  },
  /** Recupera una reserva borrada, si su hueco sigue libre */
  restaurarReserva(r: Reserva) {
    almacen.cambiar((e) => (ocupa(r) && choque(e.reservas, r) ? e : { ...e, reservas: [...e.reservas, r] }));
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
      reservas: e.reservas.map((r) => (r.sofa === mesa && r.estado === "sentada" ? { ...r, estado: "terminada" } : r)),
    }));
  },
  /** Pedidos de ejemplo o panel en blanco. Las reservas no se tocan */
  empezarTurno(conEjemplos: boolean) {
    almacen.cambiar((e) => ({ ...(conEjemplos ? turnoDemo() : turnoVacio()), reservas: e.reservas }));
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
