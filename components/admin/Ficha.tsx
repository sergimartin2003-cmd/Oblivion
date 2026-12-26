"use client";
import { useState } from "react";
import { Boton } from "@/components/ui/Boton";
import { Hoja } from "@/components/ui/Hoja";
import { uid } from "@/lib/formato";
import { VIBES } from "@/lib/ruleta";
import type { Producto, Sabor, Tabaco, Vibe } from "@/lib/tipos";
import { campo } from "./Acceso";
import { leerPrecio, type Mandar } from "./Admin";

/** Lo que se está editando. Sin x, es nuevo */
export type Abierta = { es: "sabor"; x?: Sabor; tabaco?: Tabaco } | { es: "producto"; x?: Producto; cat?: "bebidas" | "comida" };

const rotulo = "mt-5 block text-sm font-semibold first:mt-1";

/** Nombre, marca, descripción y precio de algo de la carta, o su alta */
export function Ficha({ abierta, cerrar, mandar }: { abierta: Abierta; cerrar: () => void; mandar: Mandar }) {
  const { es, x } = abierta;
  const p = es === "producto" ? abierta.x : undefined;
  const s = es === "sabor" ? abierta.x : undefined;
  const [nombre, setNombre] = useState(x?.nombre ?? "");
  const [marca, setMarca] = useState(s?.marca ?? "");
  const [tabaco, setTabaco] = useState<Tabaco>(s?.tabaco ?? (es === "sabor" ? abierta.tabaco : undefined) ?? "rubio");
  const [vibes, setVibes] = useState<Vibe[]>(s?.vibes ?? []);
  const [desc, setDesc] = useState(p?.desc ?? "");
  const [precio, setPrecio] = useState(p?.precio == null ? "" : String(p.precio).replace(".", ","));
  const [enviando, setEnviando] = useState(false);
  const n = leerPrecio(precio);
  const cat = p?.cat ?? (es === "producto" ? abierta.cat : undefined);
  const sePuedeQuitar = !!x && (es === "sabor" || cat === "bebidas" || cat === "comida");

  const guardar = async () => {
    setEnviando(true);
    const datos = es === "sabor" ? { nombre, marca, tabaco, vibes } : { nombre, desc, precio: n ?? null, ...(x ? {} : { cat }) };
    const bien = await mandar(x ? { tipo: "editar", id: x.id, datos } : { tipo: es, id: `n-${uid()}`, datos }, { texto: x ? "Guardado. Ya se ve en la web." : `${nombre.trim()}: añadido a la carta.` });
    setEnviando(false);
    if (bien) cerrar();
  };
  const quitar = () => {
    mandar({ tipo: "quitar", id: x!.id }, { texto: `${x!.nombre}: quitado de la carta.`, deshacer: { tipo: "reponer", id: x!.id } });
    cerrar();
  };

  return (
    <Hoja
      abierta
      cerrar={cerrar}
      titulo={x ? x.nombre : es === "sabor" ? "Sabor nuevo" : cat === "bebidas" ? "Bebida nueva" : "Comida nueva"}
      pie={
        <Boton onClick={guardar} disabled={enviando || !nombre.trim() || n === undefined} iman={false} className="w-full">
          {enviando ? "Guardando…" : n === undefined ? "Ese precio no vale" : x ? "Guardar" : "Añadir a la carta"}
        </Boton>
      }
    >
      <label className={rotulo}>
        Nombre
        <input value={nombre} maxLength={60} autoComplete="off" onChange={(e) => setNombre(e.target.value)} className={campo} />
      </label>
      {es === "sabor" ? (
        <>
          <label className={rotulo}>
            Marca, si la tiene
            <input value={marca} maxLength={30} autoComplete="off" onChange={(e) => setMarca(e.target.value)} className={campo} />
          </label>
          <Elegir titulo="Tabaco" opciones={[["rubio", "Rubio"], ["negro", "Negro"]]} valor={[tabaco]} cambiar={(v) => setTabaco(v)} />
          <ComoEs vibes={vibes} cambiar={setVibes} />
        </>
      ) : (
        <>
          <label className={rotulo}>
            Descripción
            <textarea value={desc} rows={2} maxLength={160} onChange={(e) => setDesc(e.target.value)} className={`${campo} h-auto resize-none py-3`} />
          </label>
          <label className={rotulo}>
            Precio en euros
            <input inputMode="decimal" value={precio} placeholder="Sin precio" onChange={(e) => setPrecio(e.target.value)} className={campo} />
          </label>
        </>
      )}
      {sePuedeQuitar && (
        <button type="button" onClick={quitar} className="mt-7 min-h-11 text-sm font-semibold text-brasa underline-offset-4 hover:underline">
          Quitar de la carta para siempre
        </button>
      )}
    </Hoja>
  );
}

/** Lo que usa el recomendador para saber a quién proponérselo */
export function ComoEs({ vibes, cambiar }: { vibes: Vibe[]; cambiar: (v: Vibe[]) => void }) {
  return (
    <>
      <Elegir
        titulo="Cómo es"
        opciones={VIBES.filter((v) => v.id !== "caos").map((v) => [v.id as Vibe, v.nombre])}
        valor={vibes}
        cambiar={(v) => cambiar(vibes.includes(v) ? vibes.filter((x) => x !== v) : [...vibes, v])}
      />
      <p className="mt-2 text-xs text-niebla">Para la ruleta. Si no marcas nada, solo saldrá con «Sorpréndeme».</p>
    </>
  );
}

export function Elegir<T extends string>({ titulo, opciones, valor, cambiar }: { titulo: string; opciones: [T, string][]; valor: T[]; cambiar: (v: T) => void }) {
  return (
    <div role="group" aria-label={titulo} className="mt-5">
      <p className="text-sm font-semibold">{titulo}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {opciones.map(([id, n]) => (
          <button key={id} type="button" aria-pressed={valor.includes(id)} onClick={() => cambiar(id)} className="min-h-11 rounded-2xl border border-linea px-4 text-sm font-semibold text-niebla transition-colors hover:border-oro/60 aria-pressed:border-oro aria-pressed:bg-oro/12 aria-pressed:text-hueso">
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
