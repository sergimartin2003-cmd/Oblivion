"use client";
import { useState } from "react";
import { Boton } from "@/components/ui/Boton";
import { Hoja } from "@/components/ui/Hoja";
import { Contador, Opciones } from "@/components/ui/Opciones";
import { useCliente } from "@/context/ClienteProvider";
import { COBERTURAS, GESTORES, LIQUIDOS, SABORES } from "@/lib/carta";
import { euros } from "@/lib/formato";
import { PENDIENTE } from "@/lib/pendiente";
import type { Producto } from "@/lib/tipos";

/** Sabor, gestor de calor, líquido de la base y boquillas antes de añadir la cachimba */
export function Personalizar({ producto, cerrar }: { producto: Producto | null; cerrar: () => void }) {
  // Conserva el último producto para que la hoja no se vacíe mientras se cierra
  const [ultimo, setUltimo] = useState(producto);
  if (producto && producto !== ultimo) setUltimo(producto);
  return (
    <Formulario key={ultimo?.id ?? "nada"} abierta={!!producto} producto={ultimo} cerrar={cerrar} />
  );
}

function Formulario({ producto, abierta, cerrar }: { producto: Producto | null; abierta: boolean; cerrar: () => void }) {
  const { anadir } = useCliente();
  const [sabor, setSabor] = useState<string | null>(null);
  const [gestor, setGestor] = useState("Kaloud");
  const [liquido, setLiquido] = useState("Agua");
  const [boquillas, setBoquillas] = useState(1);
  const [cobertura, setCobertura] = useState<string | null>(null);
  if (!producto) return null;

  const tipo = producto.elegir;
  const cachimba = tipo === "cachimba" || tipo === "cachimba-gofre";
  const pideSabor = cachimba || tipo === "cazoleta";
  const pideCobertura = tipo === "gofre" || tipo === "cachimba-gofre";
  const extra = cachimba ? LIQUIDOS.find((l) => l.id === liquido)!.extra : 0;
  const precio = producto.precio === null ? null : producto.precio + (extra ?? 0);
  const falta = pideSabor && !sabor ? "Elige un sabor" : pideCobertura && !cobertura ? "Elige la cobertura" : null;

  const listo = () => {
    anadir({
      productoId: producto.id,
      nombre: producto.nombre,
      precio,
      cat: producto.cat,
      opciones: [
        ...(pideSabor && sabor ? [sabor] : []),
        ...(cachimba ? [gestor, liquido, `${boquillas} ${boquillas === 1 ? "boquilla" : "boquillas"}`] : []),
        ...(pideCobertura && cobertura ? [cobertura] : []),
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
      {pideSabor && <Opciones titulo="Sabor" lista={SABORES.map((id) => ({ id }))} valor={sabor} cambiar={setSabor} />}
      {cachimba && (
        <>
          <Opciones titulo="Gestor de calor" columnas lista={GESTORES.map((g) => ({ id: g.id, detalle: g.desc, pendiente: g.pendiente }))} valor={gestor} cambiar={setGestor} />
          <Opciones titulo="Base" columnas lista={LIQUIDOS.map((l) => ({ id: l.id, detalle: l.extra === null ? `Suplemento: ${PENDIENTE}` : l.extra ? `+${euros(l.extra)}` : undefined }))} valor={liquido} cambiar={setLiquido} />
        </>
      )}
      {pideCobertura && <Opciones titulo="Cobertura del gofre" lista={COBERTURAS.map((id) => ({ id }))} valor={cobertura} cambiar={setCobertura} />}
      {cachimba && (
        <div className="mt-6 flex items-center justify-between">
          <span className="text-sm font-semibold">Boquillas</span>
          <Contador valor={boquillas} cambiar={setBoquillas} max={6} etiqueta="Boquillas" />
        </div>
      )}
    </Hoja>
  );
}
