"use client";
import { useState } from "react";
import { Boton } from "@/components/ui/Boton";
import { Hoja } from "@/components/ui/Hoja";
import { Contador, Opciones } from "@/components/ui/Opciones";
import { useCliente, type Eleccion } from "@/context/ClienteProvider";
import { useMenu } from "@/context/MenuProvider";
import { conMarca, esCubata, GESTORES, LIQUIDOS, MEZCLAS, NOMBRE_CAZOLETA } from "@/lib/carta";
import { euros } from "@/lib/formato";
import { buscar, saboresPara } from "@/lib/menu";
import { PENDIENTE } from "@/lib/pendiente";
import { SelectorSabor } from "./SelectorSabor";

const TABACO = { rubio: "Rubio", fusion: "Fusión", negro: "Negro", vip: "VIP" };

/** Lo que hay que elegir antes de añadir algo: sabor y montaje de la cachimba, variedad de la bebida o con qué va el cubata */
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
  const [con, setCon] = useState<string | null>(null);
  const [anadido, setAnadido] = useState(false);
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

  const pideVariante = !!(producto.variantes?.length || producto.otra);
  const cubata = esCubata(producto.grupo);
  const nombre = cazoleta ? NOMBRE_CAZOLETA : producto.nombre;
  const extra = cachimba ? LIQUIDOS.find((l) => l.id === liquido)!.extra : 0;
  const precio = producto.precio === null ? null : producto.precio + (extra ?? 0);
  const falta = producto.agotado
    ? "Se ha agotado"
    : (cachimba || cazoleta) && !sabor
      ? "Elige un sabor"
      : pideVariante && !variante?.trim()
        ? variante === null && producto.variantes?.length ? "Elige cuál quieres" : "Escribe cuál quieres"
        : cubata && !con?.trim()
          ? con === null ? "Elige con qué" : "Escribe con qué"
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
        ...(pideVariante && variante ? [variante.trim()] : []),
        ...(cubata && con ? [con === "Solo" ? con : `Con ${con.trim()}`] : []),
        ...(anadido && producto.anadido ? [producto.anadido] : []),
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
      {pideVariante && <UnaDe titulo="Cuál quieres" lista={producto.variantes ?? []} otra={producto.otra} valor={variante} cambiar={setVariante} />}
      {cubata && <UnaDe titulo="Con qué lo quieres" lista={MEZCLAS} otra="Otro refresco" valor={con} cambiar={setCon} />}
      {producto.anadido && (
        <label className="mt-6 flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold">
          <input type="checkbox" checked={anadido} onChange={(e) => setAnadido(e.target.checked)} className="size-5 shrink-0 accent-oro" />
          {producto.anadido}
        </label>
      )}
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

/** Elegir una de la lista o escribirla si no está. Sin lista, se escribe directamente. valor "" = va a escribirla */
function UnaDe({ titulo, lista, otra, valor, cambiar }: { titulo: string; lista: string[]; otra?: string; valor: string | null; cambiar: (v: string) => void }) {
  const escribe = !!otra && (!lista.length || (valor !== null && !lista.includes(valor)));
  return (
    <>
      {lista.length > 0 && <Opciones titulo={titulo} lista={[...lista, ...(otra ? [otra] : [])].map((id) => ({ id }))} valor={escribe ? otra! : valor} cambiar={(v) => cambiar(v === otra ? "" : v)} />}
      {escribe && (
        <label className={`block text-sm font-semibold ${lista.length ? "mt-3" : "mt-2"}`}>
          {lista.length ? <span className="sr-only">Escribe cuál</span> : otra}
          <input
            autoFocus={lista.length > 0}
            value={valor ?? ""}
            maxLength={40}
            autoComplete="off"
            placeholder={lista.length ? "Escribe cuál" : ""}
            onChange={(e) => cambiar(e.target.value)}
            className="mt-2 h-12 w-full rounded-2xl border border-linea bg-obsidiana px-4 text-base font-normal text-hueso placeholder:text-niebla/70 focus:border-oro focus:outline-none"
          />
        </label>
      )}
    </>
  );
}
