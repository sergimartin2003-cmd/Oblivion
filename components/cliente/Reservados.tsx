"use client";
import { Check, Clock3 } from "lucide-react";
import Image from "next/image";
import { useMemo, useState, type FormEvent } from "react";
import { Boton } from "@/components/ui/Boton";
import { Hoja } from "@/components/ui/Hoja";
import { Contador } from "@/components/ui/Opciones";
import { useBar } from "@/context/BarProvider";
import { CARTA } from "@/lib/carta";
import { euros } from "@/lib/formato";
import { horasReserva, LOCAL } from "@/lib/local";
import { fechaISO } from "@/lib/store";

const ZONAS = [
  { id: "Sofá capitoné", foto: "/fotos/sala.webp", detalle: "Hasta 6" },
  { id: "Sala reservada", foto: "/fotos/batidos.webp", detalle: "Hasta 12" },
  { id: "Terraza", foto: "/fotos/atardecer.webp", detalle: "Hasta 8" },
];
const TOPE: Record<string, number> = { "Sofá capitoné": 6, "Sala reservada": 12, Terraza: 8 };
const BOTELLAS = CARTA.filter((p) => p.cat === "botellas");
const campo = "mt-2 h-12 w-full rounded-2xl border border-linea bg-obsidiana px-4 text-base font-normal text-hueso placeholder:text-niebla/70 focus:border-oro focus:outline-none";

export function Reservados() {
  const [abierta, setAbierta] = useState(false);
  return (
    <section id="reservados" className="relative scroll-mt-20 overflow-hidden">
      <div className="relative mx-auto grid max-w-[88rem] items-center gap-10 px-5 py-16 sm:px-10 md:grid-cols-[1.15fr_1fr] md:gap-16 md:py-28">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] md:aspect-[5/4]">
          <Image src="/fotos/sala.webp" alt="Sala de Oblivion con sofás capitoné, luz azul en el techo y el rótulo de madera sobre hiedra" fill sizes="(min-width: 768px) 52vw, 100vw" className="object-cover" />
        </div>
        <div>
          <h2 className="titular text-[clamp(2.9rem,12vw,5.2rem)]">
            Tu sofá. Tu botella. <em className="text-oro-claro">Tu gente.</em>
          </h2>
          <p className="mt-5 max-w-[42ch] leading-relaxed text-hueso/75">
            Di cuántos sois y qué queréis encontrar en la mesa. El bar os lo confirma y al llegar está todo puesto.
          </p>
          <Boton className="mt-8" onClick={() => setAbierta(true)}>Reservar sofá</Boton>
        </div>
      </div>
      <Formulario abierta={abierta} cerrar={() => setAbierta(false)} />
    </section>
  );
}

function Formulario({ abierta, cerrar }: { abierta: boolean; cerrar: () => void }) {
  const { estado, hacer } = useBar();
  const [zona, setZona] = useState(ZONAS[0].id);
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [personas, setPersonas] = useState(4);
  const [botella, setBotella] = useState("Lo vemos allí");
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [idReserva, setIdReserva] = useState<string | null>(null);
  const horas = useMemo(() => horasReserva(fecha), [fecha]);
  const reserva = estado.reservas.find((r) => r.id === idReserva);
  const cerrado = !!fecha && !horas.length;
  const telefonoOk = /^[+\d][\d\s]{8,15}$/.test(telefono.trim());
  const valido = !!fecha && horas.includes(hora) && nombre.trim().length > 1 && telefonoOk;

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (valido) setIdReserva(hacer.reservar({ nombre: nombre.trim(), telefono: telefono.trim(), zona, fecha, hora, personas, botella }));
  };
  const elegirZona = (z: string) => {
    setZona(z);
    setPersonas((p) => Math.min(p, TOPE[z]));
  };

  return (
    <Hoja
      abierta={abierta}
      cerrar={() => {
        cerrar();
        if (reserva) setIdReserva(null);
      }}
      titulo={reserva ? "Tu reserva" : "Reservar"}
      ancho="sm:max-w-2xl"
      pie={
        !reserva && (
          <Boton type="submit" form="reserva" disabled={!valido} iman={false} className="w-full">
            {valido ? "Pedir la reserva" : "Completa fecha, hora, nombre y teléfono"}
          </Boton>
        )
      }
    >
      {reserva ? (
        <div className="py-6" aria-live="polite">
          <p className="titular text-3xl italic text-oro-claro sm:text-4xl">
            {reserva.zona}, {reserva.personas} {reserva.personas === 1 ? "persona" : "personas"}
          </p>
          <p className="mt-3 text-hueso/80">
            {new Date(`${reserva.fecha}T12:00`).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })} a las {reserva.hora}. {reserva.botella === "Lo vemos allí" ? "Botella por decidir." : reserva.botella}
          </p>
          <p className="mt-6 flex items-center gap-3 rounded-2xl border border-linea p-4 text-sm font-semibold">
            {reserva.estado === "confirmada" ? <Check size={18} className="text-led" aria-hidden /> : <Clock3 size={18} className="text-oro" aria-hidden />}
            {reserva.estado === "pendiente" && "Esperando a que el bar la confirme"}
            {reserva.estado === "confirmada" && "Confirmada. Os esperamos"}
            {reserva.estado === "rechazada" && "A esa hora está completo. Prueba con otra o llámanos"}
          </p>
        </div>
      ) : (
        <form id="reserva" onSubmit={enviar}>
          {LOCAL.demo && (
            <p className="mb-6 rounded-2xl border border-led/40 bg-led/10 px-4 py-3 text-sm leading-relaxed">
              Web de demostración: esta reserva no llega al bar. Para reservar de verdad, llama al{" "}
              <a className="font-semibold text-led underline underline-offset-4" href={`tel:${LOCAL.telefonoEnlace}`}>{LOCAL.telefono}</a>.
            </p>
          )}
          <fieldset>
            <legend className="mb-3 text-sm font-semibold">Zona</legend>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {ZONAS.map((z) => (
                <label key={z.id} className="group relative block aspect-[3/4] overflow-hidden rounded-2xl border border-transparent has-checked:border-oro has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-oro-claro sm:aspect-square">
                  <input type="radio" name="zona" className="sr-only" checked={zona === z.id} onChange={() => elegirZona(z.id)} />
                  <Image src={z.foto} alt="" fill sizes="220px" className="object-cover opacity-45 transition-opacity group-has-checked:opacity-90" />
                  <span className="absolute inset-0 bg-linear-to-t from-obsidiana via-obsidiana/30 to-transparent" />
                  <span className="absolute inset-x-3 bottom-3">
                    <span className="block text-sm font-bold leading-tight">{z.id}</span>
                    <span className="text-xs text-hueso/75">{z.detalle}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-semibold">
              Día
              <input type="date" required min={abierta ? fechaISO(new Date()) : undefined} value={fecha} onChange={(e) => { setFecha(e.target.value); setHora(""); }} className={campo} aria-describedby="ayuda-dia" />
              <span id="ayuda-dia" className={`mt-1.5 block text-xs font-normal ${cerrado ? "text-brasa" : "text-niebla"}`}>
                {cerrado ? "Los lunes cerramos. Elige otro día." : "Cerramos los lunes."}
              </span>
            </label>
            <label className="block text-sm font-semibold">
              Hora
              <select required value={hora} onChange={(e) => setHora(e.target.value)} disabled={!horas.length} className={`${campo} disabled:opacity-50`}>
                <option value="">{fecha ? "Elige hora" : "Primero el día"}</option>
                {horas.map((h) => <option key={h}>{h}</option>)}
              </select>
            </label>
            <div className="flex items-center justify-between sm:col-span-2">
              <span className="text-sm font-semibold">Cuántos sois</span>
              <Contador valor={personas} cambiar={setPersonas} max={TOPE[zona]} etiqueta="Personas" />
            </div>
            <label className="block text-sm font-semibold sm:col-span-2">
              Botella en la mesa
              <select value={botella} onChange={(e) => setBotella(e.target.value)} className={campo}>
                <option>Lo vemos allí</option>
                {BOTELLAS.map((b) => <option key={b.id} value={b.nombre}>{b.nombre}, {euros(b.precio)}</option>)}
              </select>
            </label>
            <label className="block text-sm font-semibold">
              Nombre
              <input required autoComplete="name" value={nombre} onChange={(e) => setNombre(e.target.value)} className={campo} placeholder="A nombre de…" />
            </label>
            <label className="block text-sm font-semibold">
              Teléfono
              <input required type="tel" autoComplete="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} className={campo} placeholder="600 000 000" />
              {telefono.length > 8 && !telefonoOk && <span className="mt-1.5 block text-xs font-normal text-brasa">Revisa el número.</span>}
            </label>
          </div>
        </form>
      )}
    </Hoja>
  );
}
