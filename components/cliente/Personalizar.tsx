"use client";
import { useState } from "react";
import { Boton } from "@/components/ui/Boton";
import { Hoja } from "@/components/ui/Hoja";
import { Contador, Opciones } from "@/components/ui/Opciones";
import { useCliente } from "@/context/ClienteProvider";
import { GESTORES, LIQUIDOS, SABORES } from "@/lib/carta";
import { euros } from "@/lib/formato";
import { PENDIENTE } from "@/lib/pendiente";
import type { Producto } from "@/lib/tipos";
import { SaborRubio } from "./SaborRubio";

/** Lo que se va a pedir. Con sabor si lo ha tocado en la lista de la carta */
export interface Eleccion {
  producto: Producto;
  sabor?: string;
}

/** Sabor, gestor de calor, líquido de la base y boquillas antes de añadir la cachimba */
export function Personalizar({ eleccion, cerrar }: { eleccion: Eleccion | null; cerrar: () => void }) {
  // Conserva la última para que la hoja no se vacíe mientras se cierra. Cada vez que se abre, empieza de cero
  const [ultima, setUltima] = useState({ eleccion, vez: 0 });
  if (eleccion && eleccion !== ultima.eleccion) setUltima({ eleccion, vez: ultima.vez + 1 });
  return (
    <Formulario key={ultima.vez} abierta={!!eleccion} producto={ultima.eleccion?.producto ?? null} inicial={ultima.eleccion?.sabor ?? null} cerrar={cerrar} />
  );
}

function Formulario({ producto, inicial, abierta, cerrar }: { producto: Producto | null; inicial: string | null; abierta: boolean; cerrar: () => void }) {
  const { anadir } = useCliente();
  const [sabor, setSabor] = useState(inicial);
  const [variante, setVariante] = useState<string | null>(null);
  const [gestor, setGestor] = useState("Kaloud");
  const [liquido, setLiquido] = useState("Agua");
  const [boquillas, setBoquillas] = useState(1);
  if (!producto) return null;

  const tipo = producto.elegir;
  const cachimba = tipo === "cachimba";
  const pideSabor = cachimba || tipo === "cazoleta";
  const extra = cachimba ? LIQUIDOS.find((l) => l.id === liquido)!.extra : 0;
  const precio = producto.precio === null ? null : producto.precio + (extra ?? 0);
  const falta = pideSabor && !sabor ? "Elige un sabor" : tipo === "variante" && !variante ? "Elige cuál quieres" : null;

  const listo = () => {
    anadir({
      productoId: producto.id,
      nombre: producto.nombre,
      precio,
      cat: producto.cat,
      opciones: [
        ...(pideSabor && sabor ? [sabor] : []),
        ...(variante ? [variante] : []),
        ...(cachimba ? [gestor, liquido, `${boquillas} ${boquillas === 1 ? "boquilla" : "boquillas"}`] : []),
      ],
    });
    cerrar();
  };

  return (
    <Hoja
      abierta={abierta}
      cerrar={cerrar}
      titulo={producto.nombre}
      ancho="sm:max-w-xl"
      pie={
        <Boton onClick={listo} disabled={!!falta} iman={false} className="w-full">
          {falta ?? "Añadir al pedido"}
          {!falta && <span className="tabular-nums opacity-75">{euros(precio)}{extra === null && precio !== null && " + suplemento"}</span>}
        </Boton>
      }
    >
      {producto.desc && <p className="text-sm text-niebla">{producto.desc}</p>}
      {producto.variantes && <Opciones titulo="Cuál quieres" columnas lista={producto.variantes.map((id) => ({ id }))} valor={variante} cambiar={setVariante} />}
      {pideSabor && producto.rubio && <SaborRubio valor={sabor} cambiar={setSabor} />}
      {pideSabor && !producto.rubio && <Opciones titulo="Sabor" lista={SABORES.map((id) => ({ id }))} valor={sabor} cambiar={setSabor} />}
      {cachimba && (
        <>
          <Opciones titulo="Gestor de calor" columnas lista={GESTORES.map((g) => ({ id: g.id, detalle: g.desc, pendiente: g.pendiente }))} valor={gestor} cambiar={setGestor} />
          <Opciones titulo="Base" columnas lista={LIQUIDOS.map((l) => ({ id: l.id, detalle: l.extra === null ? `Suplemento: ${PENDIENTE}` : l.extra ? `+${euros(l.extra)}` : undefined }))} valor={liquido} cambiar={setLiquido} />
        </>
      )}
      {cachimba && (
        <div className="mt-6 flex items-center justify-between">
          <span className="text-sm font-semibold">Boquillas</span>
          <Contador valor={boquillas} cambiar={setBoquillas} max={6} etiqueta="Boquillas" />
        </div>
      )}
    </Hoja>
  );
}
