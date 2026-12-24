"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Clock3, X } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Boton } from "@/components/ui/Boton";
import { FotoViva } from "@/components/ui/FotoViva";
import { Hoja } from "@/components/ui/Hoja";
import { Contador } from "@/components/ui/Opciones";
import { PlanoSofas, type EstadoSofa } from "@/components/ui/PlanoSofas";
import { TituloHumo } from "@/components/ui/TituloHumo";
import { useBar } from "@/context/BarProvider";
import { CARTA } from "@/lib/carta";
import { PENDIENTE } from "@/lib/pendiente";
import { euros } from "@/lib/formato";
import { useAhora } from "@/lib/ganchos";
import { aLas, hora as textoHora, LOCAL } from "@/lib/local";
import { choque, duracionEn, entradas, nocheDe, sumarDias, textoFecha } from "@/lib/reservas";
import { nombreSofa, sala, SALAS, SOFAS, sofa as verSofa, type SalaId, type Sofa } from "@/lib/sofas";

/** Una vez cada nombre: mientras falten, todas las botellas se llaman igual */
const BOTELLAS = CARTA.filter((p) => p.cat === "botellas").filter((p, i, l) => l.findIndex((x) => x.nombre === p.nombre) === i);
const MAX = Math.max(...SOFAS.map((s) => s.plazas ?? 20));
const campo = "mt-2 h-12 w-full rounded-2xl border border-linea bg-obsidiana px-4 text-base font-normal text-hueso placeholder:text-niebla/70 focus:border-oro focus:outline-none";
const ficha = "min-h-11 shrink-0 rounded-2xl border border-linea px-4 text-sm font-semibold text-niebla transition-colors hover:border-oro/60 aria-pressed:border-oro aria-pressed:bg-oro/15 aria-pressed:text-hueso disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-linea";

export function Reservados() {
  const [abierta, setAbierta] = useState(false);
  const [sofaIni, setSofaIni] = useState<number | null>(null);
  const abrir = (n: number | null) => {
    setSofaIni(n);
    setAbierta(true);
  };
  return (
    <section id="reservados" className="relative scroll-mt-20 overflow-hidden">
      <div className="relative mx-auto max-w-[88rem] px-5 py-16 sm:px-10 md:py-28">
        <div className="grid items-end gap-8 md:grid-cols-[1.2fr_1fr] md:gap-16">
          <TituloHumo texto="Tu sofá. Tu botella. *Tu gente.*" className="text-[clamp(2.9rem,12vw,6rem)]" />
          <div>
            <p className="max-w-[42ch] leading-relaxed text-hueso/75">Toca un sofá del plano y elige noche y hora. El bar revisa tu reserva y te la confirma.</p>
            <Boton className="mt-6" onClick={() => abrir(null)}>Reservar sofá</Boton>
          </div>
        </div>
        <div className="mt-10 grid gap-4 md:mt-14 lg:grid-cols-[1.75fr_1fr]">
          <div className="rounded-[1.75rem] border border-linea bg-carbon/70 p-2 sm:p-5">
            <PlanoSofas estadoDe={() => "libre"} elegido={null} elegir={abrir} />
            <PlanoPendiente />
          </div>
          <FotoViva fotos={["/fotos/sala.webp", "/fotos/batidos.webp", "/fotos/shisha-gofre.webp", "/fotos/trio.webp"]} alt="Las salas de Oblivion, con sofás capitoné, luz azul y pared de relieve" sizes="(min-width: 1024px) 32vw, 100vw" className="aspect-[4/3] rounded-[1.75rem] lg:aspect-auto" />
        </div>
      </div>
      <Formulario abierta={abierta} sofaIni={sofaIni} cerrar={() => setAbierta(false)} />
    </section>
  );
}

function Formulario({ abierta, sofaIni, cerrar }: { abierta: boolean; sofaIni: number | null; cerrar: () => void }) {
  const { estado, hacer } = useBar();
  const ahora = useAhora(30_000);
  const hoy = ahora ? nocheDe(ahora) : "";
  const [fecha, setFecha] = useState("");
  const [inicio, setInicio] = useState<number | null>(null);
  const [personas, setPersonas] = useState(4);
  const [sofa, setSofa] = useState<number | null>(null);
  const [zoom, setZoom] = useState<SalaId | null>(null);
  const [botella, setBotella] = useState("");
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [nota, setNota] = useState("");
  const [idReserva, setIdReserva] = useState<string | null>(null);
  const [perdido, setPerdido] = useState(false);

  const dias = useMemo(() => (hoy ? Array.from({ length: 28 }, (_, i) => sumarDias(hoy, i)) : []), [hoy]);
  const horas = useMemo(() => (fecha && ahora ? entradas(fecha, ahora) : []), [fecha, ahora]);
  const reserva = estado.reservas.find((r) => r.id === idReserva);
  const dura = inicio !== null && fecha ? duracionEn(fecha, inicio) : 0;
  const telefonoOk = /^[+\d][\d\s]{8,15}$/.test(telefono.trim());

  useEffect(() => {
    if (!abierta) return;
    setPerdido(false);
    if (!sofaIni) return;
    const s = verSofa(sofaIni)!;
    setSofa(sofaIni);
    // En el móvil el plano entero se queda pequeño: se acerca a la sala del sofá tocado
    if (window.innerWidth < 640) setZoom(s.sala);
    setPersonas((p) => Math.min(p, s.plazas ?? p));
  }, [abierta, sofaIni]);

  const estadoDe = (s: Sofa): EstadoSofa => {
    if (inicio !== null && choque(estado.reservas, { sofa: s.n, fecha, inicio, duracion: dura })) return "ocupado";
    return s.plazas !== null && s.plazas < personas ? "pequeno" : "libre";
  };
  const elegido = sofa ? verSofa(sofa) : undefined;
  const sofaOk = !!elegido && estadoDe(elegido) === "libre";
  const falta = !fecha ? "Elige el día" : inicio === null ? "Elige la hora" : !sofaOk ? "Elige un sofá libre" : nombre.trim().length < 2 ? "Falta tu nombre" : !telefonoOk ? "Falta tu teléfono" : null;

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (falta || !elegido || inicio === null) return;
    const id = hacer.reservar({
      sofa: elegido.n, fecha, inicio, duracion: dura, personas, botella, ocasion: "", nota: nota.trim(),
      nombre: nombre.trim(), telefono: telefono.trim(), origen: "web", estado: "pendiente",
    });
    setPerdido(!id);
    if (id) setIdReserva(id);
    else setSofa(null);
  };

  return (
    <Hoja
      abierta={abierta}
      cerrar={() => {
        cerrar();
        if (reserva) {
          setIdReserva(null);
          setSofa(null);
          setInicio(null);
        }
      }}
      titulo={reserva ? "Tu reserva" : "Reservar sofá"}
      ancho="sm:max-w-3xl"
      pie={
        !reserva && (
          <Boton type="submit" form="reserva" disabled={!!falta} iman={false} className="w-full">
            {falta ?? `Pedir ${nombreSofa(elegido!.n).toLowerCase()}, ${textoFecha(fecha, { weekday: "short", day: "numeric" })} ${aLas(inicio!)}`}
          </Boton>
        )
      }
    >
      {reserva ? (
        <Resumen r={reserva} />
      ) : (
        <form id="reserva" onSubmit={enviar}>
          {LOCAL.demo && (
            <p className="mb-6 rounded-2xl border border-led/40 bg-led/10 px-4 py-3 text-sm leading-relaxed">
              Web de demostración: esta reserva no llega al bar. Para reservar de verdad, llama al{" "}
              <a className="whitespace-nowrap font-semibold text-led underline underline-offset-4" href={`tel:${LOCAL.telefonoEnlace}`}>{LOCAL.telefono}</a>.
            </p>
          )}

          <h3 className="text-sm font-semibold">Día</h3>
          <div className="sin-barra -mx-5 mt-3 flex snap-x gap-2 overflow-x-auto px-5 pb-1 sm:-mx-7 sm:px-7" role="group" aria-label="Día">
            {dias.map((d) => {
              const cerrado = !entradas(d, ahora ?? undefined).length;
              return (
                <button key={d} type="button" data-dia={d} disabled={cerrado} aria-pressed={fecha === d} aria-label={`${textoFecha(d)}${cerrado ? ", cerrado" : ""}`} onClick={() => { setFecha(d); setInicio((h) => (h !== null && entradas(d, ahora ?? undefined).includes(h) ? h : null)); }} className={`${ficha} grid w-[4.6rem] snap-start place-items-center px-0 py-2.5`}>
                  <span className="text-xs font-medium">{d === hoy ? "Hoy" : textoFecha(d, { weekday: "short" })}</span>
                  <span className="text-xl font-extrabold leading-tight tabular-nums">{textoFecha(d, { day: "numeric" })}</span>
                  <span className="text-xs font-medium">{cerrado ? "Cerrado" : textoFecha(d, { month: "short" })}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Cuántos sois</h3>
            <Contador valor={personas} cambiar={setPersonas} max={MAX} etiqueta="Personas" />
          </div>

          <h3 className="mt-6 text-sm font-semibold">Hora de llegada</h3>
          {horas.length ? (
            <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6" role="group" aria-label="Hora de llegada">
              {horas.map((h) => <button key={h} type="button" data-hora={h} aria-pressed={inicio === h} onClick={() => setInicio(h)} className={`${ficha} px-0 tabular-nums`}>{textoHora(h)}</button>)}
            </div>
          ) : (
            <p className="mt-3 text-sm text-niebla">Elige antes el día.</p>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold">Elige tu sofá</h3>
            <ul className="flex gap-4 text-xs text-niebla">
              <li className="flex items-center gap-1.5"><span className="size-3 rounded border border-oro bg-oro/20" />Libre</li>
              <li className="flex items-center gap-1.5"><span className="size-3 rounded bg-oro" />El tuyo</li>
              <li className="flex items-center gap-1.5"><span className="size-3 rounded border border-linea bg-ceniza" />Ocupado</li>
            </ul>
          </div>
          <div className="sin-barra -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="group" aria-label="Sala">
            {[{ id: null, nombre: "Todo" }, ...SALAS].map((s) => <button key={s.nombre} type="button" aria-pressed={zoom === s.id} onClick={() => setZoom(s.id)} className={ficha}>{s.nombre}</button>)}
          </div>
          <div className="mt-3 rounded-3xl border border-linea bg-obsidiana p-1.5 sm:p-4">
            <PlanoSofas estadoDe={estadoDe} elegido={sofaOk ? sofa : null} elegir={(n) => { setSofa(n); setPerdido(false); }} zoom={zoom} />
            <PlanoPendiente />
          </div>
          <p className="mt-3 min-h-10 text-sm" aria-live="polite">
            {perdido ? (
              <span className="text-brasa">Se acaban de quedar ese sofá. Elige otro.</span>
            ) : elegido && !sofaOk ? (
              <span className="text-brasa">{nombreSofa(elegido.n)} {estadoDe(elegido) === "ocupado" ? "está cogido a esa hora. Prueba otra hora u otro sofá." : `es para ${elegido.plazas}. Elige uno más grande.`}</span>
            ) : elegido ? (
              <><b className="text-oro-claro">{nombreSofa(elegido.n)}</b>, {sala(elegido.sala).nombre}. Plazas: <span className="text-oro-claro">{elegido.plazas ?? PENDIENTE}</span>.{inicio !== null && <> Desde {aLas(inicio).slice(2)}, hasta <span className="text-oro-claro">{PENDIENTE}</span>.</>}</>
            ) : (
              <span className="text-niebla">Toca un sofá del plano.</span>
            )}
          </p>

          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-semibold">
              Nombre
              <input required autoComplete="name" value={nombre} onChange={(e) => setNombre(e.target.value)} className={campo} placeholder="A nombre de…" />
            </label>
            <label className="block text-sm font-semibold">
              Teléfono
              <input required type="tel" autoComplete="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} className={campo} placeholder="600 000 000" />
              {telefono.length > 8 && !telefonoOk && <span className="mt-1.5 block text-xs font-normal text-brasa">Revisa el número.</span>}
            </label>
            <label className="block text-sm font-semibold">
              Botella en la mesa
              <select value={botella} onChange={(e) => setBotella(e.target.value)} className={campo}>
                <option value="">Lo vemos allí</option>
                {BOTELLAS.map((b) => <option key={b.id} value={b.nombre}>{b.nombre}{b.precio !== null && `, ${euros(b.precio)}`}</option>)}
              </select>
            </label>
            <label className="block text-sm font-semibold">
              Algo que debamos saber
              <input value={nota} maxLength={140} onChange={(e) => setNota(e.target.value)} className={campo} placeholder="Es un cumpleaños, llegamos tarde…" />
            </label>
          </div>
        </form>
      )}
    </Hoja>
  );
}

function PlanoPendiente() {
  if (SOFAS.every((s) => s.plazas !== null)) return null;
  return <p className="px-3 pb-3 pt-1 text-sm text-niebla">Sofás, plazas y distribución: <span className="font-semibold text-oro-claro">{PENDIENTE}</span></p>;
}

function Resumen({ r }: { r: ReturnType<typeof useBar>["estado"]["reservas"][number] }) {
  const s = verSofa(r.sofa)!;
  const texto =
    r.estado === "pendiente" ? "Esperando a que el bar la confirme"
    : r.estado === "confirmada" ? "Confirmada. Os esperamos"
    : r.estado === "cancelada" ? "El bar no puede guardaros ese sofá. Prueba con otro o llámanos"
    : r.estado === "ausente" ? "La reserva ha caducado"
    : "Ya estáis en casa. Disfrutad";
  return (
    <div className="grid gap-6 py-3 sm:grid-cols-[1fr_1.1fr] sm:items-center" aria-live="polite">
      <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
        <FotoViva fotos={[sala(s.sala).foto]} alt="" sizes="360px" className="aspect-[4/3] rounded-3xl" />
      </motion.div>
      <div>
        <p className="titular text-4xl italic text-oro-claro">{nombreSofa(r.sofa)}, {sala(s.sala).nombre}</p>
        <p className="mt-3 leading-relaxed text-hueso/80">
          {textoFecha(r.fecha)}, {aLas(r.inicio)}. {r.personas} {r.personas === 1 ? "persona" : "personas"}, a nombre de {r.nombre}. {r.botella ? `${r.botella}.` : "Botella por decidir."}
        </p>
        <AnimatePresence mode="wait">
          <motion.p key={r.estado} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-5 flex items-center gap-3 rounded-2xl border border-linea p-4 text-sm font-semibold">
            {r.estado === "pendiente" ? <Clock3 size={18} className="latido shrink-0 text-oro" aria-hidden /> : r.estado === "cancelada" || r.estado === "ausente" ? <X size={18} className="shrink-0 text-brasa" aria-hidden /> : <Check size={18} className="shrink-0 text-led" aria-hidden />}
            {texto}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
