"use client";
import { useState } from "react";
import { Boton } from "@/components/ui/Boton";
import type { Producto, Tabaco, Vibe } from "@/lib/tipos";
import { campo } from "./Acceso";
import { Interruptor, leerPrecio, type Mandar } from "./Admin";
import { ComoEs, Elegir } from "./Ficha";

const rotulo = "mt-5 block text-sm font-semibold";

/** Cambiar la shisha del mes. Sale la primera de la carta, y también como sabor en la lista y en la ruleta */
export function ShishaDelMes({ p, mandar }: { p: Producto; mandar: Mandar }) {
  const [nombre, setNombre] = useState(p.nombre);
  const [desc, setDesc] = useState(p.desc ?? "");
  const [precio, setPrecio] = useState(p.precio === null ? "" : String(p.precio).replace(".", ","));
  const [tabacos, setTabacos] = useState<Tabaco[]>(p.tabacos ?? []);
  const [vibes, setVibes] = useState<Vibe[]>(p.vibes ?? []);
  const [enviando, setEnviando] = useState(false);
  const n = leerPrecio(precio);
  const falta = !nombre.trim() ? "Falta el nombre" : n === undefined ? "Ese precio no vale" : !tabacos.length ? "Elige con qué tabaco se sirve" : null;

  return (
    <div className="max-w-lg">
      <p className="text-sm text-niebla">Sale la primera en la carta. También se puede elegir como sabor. En la ruleta entra cuando le pones un nombre propio.</p>
      <div className="mt-3 flex items-center gap-2">
        <Interruptor nombre={p.nombre} on={!p.agotado} cambiar={(on) => mandar({ tipo: "editar", id: p.id, datos: { agotado: !on } }, { texto: on ? "La shisha del mes vuelve a la carta." : "Shisha del mes: agotada." })} />
        <span className="font-semibold">{p.agotado ? "Agotada" : "Disponible"}</span>
      </div>
      <label className={rotulo}>
        Nombre
        <input value={nombre} maxLength={60} onChange={(e) => setNombre(e.target.value)} className={campo} />
      </label>
      <label className={rotulo}>
        Qué lleva
        <textarea value={desc} rows={2} maxLength={160} onChange={(e) => setDesc(e.target.value)} className={`${campo} h-auto resize-none py-3`} />
      </label>
      <label className={rotulo}>
        Precio en euros
        <input inputMode="decimal" value={precio} placeholder="Sin precio" onChange={(e) => setPrecio(e.target.value)} className={campo} />
      </label>
      <Elegir titulo="Se sirve con tabaco" opciones={[["rubio", "Rubio"], ["negro", "Negro"]]} valor={tabacos} cambiar={(t) => setTabacos(tabacos.includes(t) ? tabacos.filter((x) => x !== t) : [...tabacos, t])} />
      <ComoEs vibes={vibes} cambiar={setVibes} />
      <Boton
        iman={false}
        disabled={enviando || !!falta}
        onClick={async () => {
          setEnviando(true);
          await mandar({ tipo: "editar", id: p.id, datos: { nombre, desc, precio: n ?? null, tabacos, vibes } }, { texto: "Shisha del mes cambiada. Ya se ve en la web." });
          setEnviando(false);
        }}
        className="mt-7 w-full"
      >
        {enviando ? "Guardando…" : (falta ?? "Guardar la shisha del mes")}
      </Boton>
    </div>
  );
}
