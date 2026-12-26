"use client";
import { useState } from "react";
import { Boton } from "@/components/ui/Boton";
import { Hoja } from "@/components/ui/Hoja";
import { Contador, Opciones } from "@/components/ui/Opciones";
import { useCliente, type Eleccion } from "@/context/ClienteProvider";
import { useMenu } from "@/context/MenuProvider";
import { conMarca, GESTORES, LIQUIDOS, NOMBRE_CAZOLETA } from "@/lib/carta";
import { euros } from "@/lib/formato";
import { buscar, saboresPara } from "@/lib/menu";
import { PENDIENTE } from "@/lib/pendiente";
import { SelectorSabor } from "./SelectorSabor";

const TABACO = { rubio: "Rubio", fusion: "Fusión", negro: "Negro", vip: "VIP" };

/** Sabor, gestor de calor, líquido de la base y boquillas antes de añadir la cachimba */
export function Personalizar() {
  const { eleccion, elegir } = useCliente();
  // Conserva la última para que la hoja no se vacíe mientras se cierra. Cada vez que se abre, empieza de cero
  const [ultima, setUltima] = useState({ eleccion, vez: 0 });
  if (eleccion && eleccion !== ultima.eleccion) setUltima({ eleccion, vez: ultima.vez + 1 });
  if (!ultima.eleccion) return null;
  return <Formulario key={ultima.vez} abierta={!!eleccion} eleccion={ultima.eleccion} cerrar={() => elegir(null)} />;
}

function Formulario({ eleccion, abierta, cerrar }: { eleccion: Eleccion; abierta: boolean; cerrar: () => void }) {
  const { anadir } = useCliente();
  const { menu } = useMenu();
  const [id, setId] = useState(eleccion.producto.id);
  const [saborId, setSaborId] = useState(eleccion.sabor ?? null);
  const [variante, setVariante] = useState<string | null>(null);
  const [gestor, setGestor] = useState("Kaloud");
  const [liquido, setLiquido] = useState("Agua");
  const [boquillas, setBoquillas] = useState(1);

  // Siempre con el precio y los sabores de ahora mismo
  const producto = buscar(menu, id) ?? eleccion.producto;
  const cachimba = producto.elegir === "cachimba";
  const cazoleta = producto.elegir === "cazoleta";
  const sabores = cachimba || cazoleta ? saboresPara(menu, producto.tabaco) : [];
  const sabor = sabores.find((s) => s.id === saborId) ?? null;
  const cazoletas = cazoleta ? menu.productos.filter((p) => p.cat === "cazoletas" && !p.agotado) : [];

  const nombre = cazoleta ? NOMBRE_CAZOLETA : producto.nombre;
  const extra = cachimba ? LIQUIDOS.find((l) => l.id === liquido)!.extra : 0;
  const precio = producto.precio === null ? null : producto.precio + (extra ?? 0);
  const falta = producto.agotado
    ? "Se ha agotado"
    : (cachimba || cazoleta) && !sabor
      ? "Elige un sabor"
      : producto.elegir === "variante" && !variante
        ? "Elige cuál quieres"
        : null;

  const listo = () => {
    anadir({
      productoId: producto.id,
      nombre,
      precio,
      cat: producto.cat,
      opciones: [
        ...(cazoleta && producto.tabaco ? [`Tabaco ${TABACO[producto.tabaco].toLowerCase()}`] : []),
        ...(sabor ? [conMarca(sabor)] : []),
        ...(variante ? [variante] : []),
        ...(cachimba ? [gestor, liquido, `${boquillas} ${boquillas === 1 ? "boquilla" : "boquillas"}`] : []),
      ],
      usa: [producto.id, ...(sabor ? [sabor.id] : [])],
    });
    cerrar();
  };

  return (
    <Hoja
      abierta={abierta}
      cerrar={cerrar}
      titulo={nombre}
      ancho="sm:max-w-xl"
      pie={
        <Boton onClick={listo} disabled={!!falta} iman={false} className="w-full">
          {falta ?? "Añadir al pedido"}
          {!falta && <span className="tabular-nums opacity-75">{euros(precio)}{extra === null && precio !== null && " + suplemento"}</span>}
        </Boton>
      }
    >
      {cazoleta && <p className="text-sm text-niebla">Otra cazoleta cargada para seguir con la misma cachimba.</p>}
      {producto.desc && <p className="text-sm text-niebla">{producto.desc}</p>}
      {producto.variantes && <Opciones titulo="Cuál quieres" columnas lista={producto.variantes.map((v) => ({ id: v }))} valor={variante} cambiar={setVariante} />}
      {cazoletas.length > 0 && (
        <Opciones
          titulo="Tabaco"
          columnas
          lista={cazoletas.map((p) => ({ id: TABACO[p.tabaco!], detalle: euros(p.precio) }))}
          valor={TABACO[producto.tabaco!]}
          cambiar={(t) => setId(cazoletas.find((p) => TABACO[p.tabaco!] === t)!.id)}
        />
      )}
      {(cachimba || cazoleta) && <SelectorSabor sabores={sabores} mezclados={producto.tabaco === "fusion" || producto.tabaco === "vip"} valor={sabor} cambiar={(s) => setSaborId(s.id)} />}
      {cachimba && (
        <>
          <Opciones titulo="Gestor de calor" columnas lista={GESTORES.map((g) => ({ id: g.id, detalle: g.desc, pendiente: g.pendiente }))} valor={gestor} cambiar={setGestor} />
          <Opciones titulo="Base" columnas lista={LIQUIDOS.map((l) => ({ id: l.id, detalle: l.extra === null ? `Suplemento: ${PENDIENTE}` : l.extra ? `+${euros(l.extra)}` : undefined }))} valor={liquido} cambiar={setLiquido} />
          <div className="mt-6 flex items-center justify-between">
            <span className="text-sm font-semibold">Boquillas</span>
            <Contador valor={boquillas} cambiar={setBoquillas} max={6} etiqueta="Boquillas" />
          </div>
        </>
      )}
    </Hoja>
  );
}
