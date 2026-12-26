"use client";
import { animate, AnimatePresence, motion, useInView, useMotionValue, type AnimationPlaybackControls } from "framer-motion";
import { Dices, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Boton } from "@/components/ui/Boton";
import { FotoViva } from "@/components/ui/FotoViva";
import { TituloHumo } from "@/components/ui/TituloHumo";
import { useBar } from "@/context/BarProvider";
import { useCliente } from "@/context/ClienteProvider";
import { useMenu } from "@/context/MenuProvider";
import { euros } from "@/lib/formato";
import { buscar } from "@/lib/menu";
import { alAzar, carretesDe, crearMezcla, filtrar, perfil, sePuedeGirar, sortear, TITULOS, VIBES, type Ingrediente } from "@/lib/ruleta";
import { acorde, clicCarrete, topeCarrete, vibrar } from "@/lib/sonido";
import type { Mezcla, Vibe } from "@/lib/tipos";
import { CARAS, Carrete, PASO } from "./Carrete";
import { Chispas } from "./Chispas";
import { Humo } from "./Humo";
import { useCalma } from "@/lib/ganchos";

/** Caras de salida: siempre las mismas para que coincidan con el servidor, y repartidas por toda la lista */
const alPrincipio = (carretes: Ingrediente[][]) =>
  carretes.map((l, r) => {
    const salto = [5, 7, 3, 1].find((n) => l.length % n) ?? 1;
    return Array.from({ length: CARAS }, (_, i) => (l.length ? l[(i * salto + r * 2) % l.length].corto : ""));
  });
const distancia = (a: number, b: number) => Math.min((a - b + CARAS) % CARAS, (b - a + CARAS) % CARAS);

/** Reparte nombres por el cilindro sin tocar las caras que se ven ahora mismo */
function repartir(actual: string[], posicion: number, destino: number, elegido: string, grupo: Ingrediente[], todos: readonly Ingrediente[]) {
  const fuente = grupo.length >= 5 ? grupo : [...todos];
  const caras = actual.map((viejo, i) => (i === destino ? elegido : viejo));
  caras.forEach((_, i) => {
    if (i === destino || distancia(i, posicion) <= 2) return;
    // Que no se vea el mismo nombre dos veces seguidas ni a los dos lados del ganador
    const cerca = [i - 2, i - 1, i + 1, i + 2].map((k) => caras[(k + CARAS) % CARAS]);
    const libres = fuente.filter((g) => !cerca.includes(g.corto));
    caras[i] = alAzar(libres.length ? libres : fuente).corto;
  });
  return caras;
}

interface Resultado {
  ingredientes: Ingrediente[];
  mezcla: Mezcla;
}

const TABACOS = ["rubio", "fusion", "negro"];

export function Ruleta() {
  const { hacer } = useBar();
  const { mesa, anadir, pedirMesa, abrirCarrito } = useCliente();
  const calma = useCalma();
  const { menu } = useMenu();

  // Rubia, fusión o negra: decide qué sabores entran. Si la elegida se agota, pasa a la siguiente que quede
  const shishas = TABACOS.flatMap((id) => buscar(menu, id) ?? []);
  const [tabacoId, setTabacoId] = useState("rubio");
  const shisha = shishas.find((p) => p.id === tabacoId && !p.agotado) ?? shishas.find((p) => !p.agotado) ?? null;
  const tabaco = shisha?.tabaco ?? "rubio";
  const carretes = useMemo(() => carretesDe(menu, tabaco), [menu, tabaco]);
  const hayDos = sePuedeGirar(carretes);

  const [vibes, setVibes] = useState<ReadonlySet<Vibe>>(new Set());
  const [caras, setCaras] = useState(() => alPrincipio(carretes));
  const [girando, setGirando] = useState([false, false, false]);
  const [posicion, setPosicion] = useState([0, 0, 0]);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [bocanada, setBocanada] = useState(0);
  const a0 = useMotionValue(0);
  const a1 = useMotionValue(0);
  const a2 = useMotionValue(0);
  const angulos = [a0, a1, a2];
  const activos = useRef<AnimationPlaybackControls[]>([]);
  const zona = useRef<HTMLDivElement>(null);
  const ocupada = girando.some(Boolean);

  const aLaVista = useInView(zona);
  const estrenada = useRef(false);

  useEffect(() => () => activos.current.forEach((c) => c.stop()), []);

  // Al cambiar de tabaco, o si el bar quita un sabor, los carretes se rehacen y se retira lo que ya no vale
  const antes = useRef(carretes);
  useEffect(() => {
    if (ocupada || antes.current === carretes) return;
    antes.current = carretes;
    setCaras(alPrincipio(carretes));
    setResultado((r) => (r && r.ingredientes.every((g, i) => carretes[i].some((h) => h.id === g.id && h.nombre === g.nombre)) ? r : null));
  }, [carretes, ocupada]);

  // Hasta la primera tirada los carretes van pasando solos, para que se vea que giran
  useEffect(() => {
    if (!aLaVista || calma || estrenada.current) return;
    const c = angulos.map((mv, i) => animate(mv, mv.get() - 360, { duration: 26 + i * 7, ease: "linear", repeat: Infinity }));
    activos.current = c;
    return () => {
      if (!estrenada.current) c.forEach((x) => x.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aLaVista, calma]);

  const alternar = (id: Vibe | "caos") => {
    if (id === "caos") return setVibes(new Set());
    setVibes((v) => {
      const n = new Set(v);
      if (!n.delete(id)) n.add(id);
      return n;
    });
  };

  const girar = async () => {
    if (ocupada || !shisha || !hayDos) return;
    const grupos = carretes.map((c) => filtrar(c, vibes));
    const ingredientes = sortear(carretes, vibes);

    estrenada.current = true;
    activos.current.forEach((c) => c.stop());
    // Cara que está delante ahora mismo, aunque el carrete venga girando solo
    const delante = angulos.map((mv) => ((Math.round(-mv.get() / PASO) % CARAS) + CARAS) % CARAS);
    const destinos = delante.map((p) => (p + CARAS / 2) % CARAS);
    setCaras((prev) => prev.map((c, r) => repartir(c, delante[r], destinos[r], ingredientes[r].corto, grupos[r], carretes[r])));
    setResultado(null);
    setGirando([true, true, true]);
    vibrar(12);

    activos.current = angulos.map((mv, r) => {
      const desde = mv.get();
      const hasta = Math.round(desde / PASO) * PASO - 360 * (calma ? 0 : 3 + r) - 180;
      let cara = Math.round(desde / PASO);
      return animate(mv, calma ? hasta : [desde, hasta - 7, hasta], {
        duration: calma ? 0.5 : 2.3 + r * 0.75,
        ...(calma ? {} : { times: [0, 0.93, 1], ease: [[0.16, 0.72, 0.2, 1], "easeOut"] }),
        onUpdate: (v: number) => {
          const c = Math.round(v / PASO);
          if (c !== cara) {
            cara = c;
            clicCarrete();
          }
        },
        onComplete: () => {
          setGirando((g) => g.map((x, i) => (i === r ? false : x)));
          topeCarrete(r);
          vibrar(r === 2 ? [18, 40, 30] : 18);
        },
      });
    });
    await Promise.all(activos.current.map((c) => c.finished));

    const [b, t, f] = ingredientes;
    const mezcla = crearMezcla(b, t, f);
    setPosicion(destinos);
    setResultado({ ingredientes, mezcla });
    setBocanada((n) => n + 1);
    acorde();
    hacer.girar(mesa, mezcla);
    // En el móvil el resultado sale por debajo: sube la máquina para que se vea entero
    const arriba = zona.current?.getBoundingClientRect().top ?? 0;
    if (window.innerWidth < 768 && arriba > 90) {
      const y = window.scrollY;
      const ir = (v: number) => window.scrollTo({ top: v, behavior: "instant" });
      if (calma) ir(y + arriba - 84);
      else activos.current.push(animate(y, y + arriba - 84, { duration: 0.9, delay: 0.35, ease: [0.16, 1, 0.3, 1], onUpdate: ir }));
    }
  };

  const pedir = () => {
    if (!resultado || !shisha) return;
    const { mezcla, ingredientes } = resultado;
    const liquido = mezcla.final === "Extra Hielo" ? "Hielo extra" : "Agua";
    const meter = () => {
      anadir({
        productoId: "mezcla",
        nombre: mezcla.nombre,
        precio: shisha.precio,
        cat: "shishas",
        opciones: [`Tabaco ${tabaco === "fusion" ? "fusión" : tabaco}`, "Kaloud", liquido, "1 boquilla"],
        mezcla,
        nota: `Mezcla: ${mezcla.base} + ${mezcla.toque} + ${mezcla.final}`,
        usa: [shisha.id, ...ingredientes.flatMap((g) => g.id ?? [])],
      });
      abrirCarrito(true);
    };
    if (mesa) meter();
    else pedirMesa(meter);
  };

  const origen = useCallback((w: number, h: number): [number, number] => [w / 2, h * 0.42], []);
  const niveles = resultado && perfil(resultado.ingredientes);

  return (
    <section id="ruleta" className="relative scroll-mt-0 overflow-hidden pb-20 pt-24 md:pb-32 md:pt-36">
      <div className="absolute inset-x-0 top-0 h-[78vw] max-h-[34rem] opacity-60 [mask-image:linear-gradient(to_bottom,transparent,#000_25%,transparent_92%)] md:inset-y-0 md:right-auto md:h-auto md:max-h-none md:w-[44%] md:opacity-100 md:[mask-image:linear-gradient(to_right,#000_45%,transparent)]">
        <FotoViva fotos={["/fotos/oro.webp", "/fotos/tallado.webp", "/fotos/violeta.webp", "/fotos/cazoletas.webp"]} alt="" sizes="(min-width: 768px) 44vw, 100vw" cada={4600} className="!absolute inset-0" posicion="50% 30%" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,var(--color-obsidiana),transparent_18%,transparent_80%,var(--color-obsidiana))]" />
      </div>

      <div className="relative mx-auto max-w-[88rem] px-5 sm:px-10">
        <div className="md:ml-auto md:w-[58%] lg:w-[54%]">
          <TituloHumo texto="Que decida *el humo.*" className="text-[clamp(3rem,13vw,5.5rem)]" />
          <p className="mt-4 max-w-[46ch] leading-relaxed text-hueso/75">
            ¿No sabes qué cachimba pedir? Di qué te apetece, gira y en barra te montan justo lo que salga.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-2 sm:mt-8" role="group" aria-label="Tipo de cachimba">
            {shishas.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={shisha?.id === p.id}
                disabled={ocupada || p.agotado}
                onClick={() => setTabacoId(p.id)}
                className="min-h-14 rounded-2xl border border-linea bg-carbon/70 px-2 py-2.5 text-center text-hueso/85 transition-colors hover:border-oro/50 disabled:opacity-60 aria-pressed:border-oro aria-pressed:bg-oro aria-pressed:text-obsidiana"
              >
                <span className="block text-sm font-bold leading-tight">{p.nombre}</span>
                <span className="mt-0.5 block text-xs tabular-nums opacity-80">{p.agotado ? "Agotada" : p.precio === null ? "" : euros(p.precio)}</span>
              </button>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" role="group" aria-label="Qué te apetece">
            {VIBES.map((v) => {
              const on = v.id === "caos" ? vibes.size === 0 : vibes.has(v.id);
              return (
                <button
                  key={v.id}
                  type="button"
                  aria-pressed={on}
                  disabled={ocupada}
                  onClick={() => alternar(v.id)}
                  className={`rounded-2xl border min-h-11 px-4 py-2.5 text-left transition-colors last:col-span-2 sm:last:col-span-1 ${
                    on ? "border-oro bg-oro/15 text-hueso" : "border-linea bg-carbon/70 text-niebla hover:border-oro/50"
                  }`}
                >
                  <span className="block text-sm font-bold">{v.nombre}</span>
                  <span className="hidden text-xs opacity-80 sm:block">{v.detalle}</span>
                </button>
              );
            })}
          </div>

          <div ref={zona} data-gira={ocupada} className="marco-vivo relative mt-4 rounded-[1.75rem] sm:mt-6 border border-oro/35 bg-carbon/93 p-3 shadow-[0_40px_90px_-30px_rgb(0_0_0/0.9)] sm:p-5">
            <div className="grid grid-cols-3 pb-2 text-center text-xs font-semibold text-niebla" aria-hidden>
              {TITULOS.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <div className="relative overflow-hidden rounded-2xl bg-[linear-gradient(to_bottom,#050506,#17171c_50%,#050506)] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.05)]" aria-hidden>
              <div className="flex divide-x divide-white/8">
                {TITULOS.map((t, r) => (
                  <Carrete key={t} caras={caras[r]} angulo={angulos[r]} girando={girando[r]} elegida={resultado ? posicion[r] : null} />
                ))}
              </div>
              <div className="pointer-events-none absolute inset-x-0 top-1/2 h-[74px] -translate-y-1/2 border-y border-oro/60 bg-oro/[0.06]" />
            </div>

            <Boton onClick={girar} disabled={ocupada || !shisha || !hayDos} iman={false} className="mt-4 w-full text-base">
              {resultado ? <RotateCcw size={18} aria-hidden /> : <Dices size={18} aria-hidden />}
              {ocupada ? "Mezclando…" : !shisha || !hayDos ? "Ahora mismo no quedan sabores" : resultado ? "Volver a girar" : "Mezclar destino"}
            </Boton>
            <Humo origen={origen} bocanada={bocanada} cantidad={0} className="rounded-[1.75rem]" />

            {bocanada > 0 && <Chispas key={bocanada} modo="estallar" className="!overflow-visible" />}

            <div aria-live="polite">
              <AnimatePresence initial={false}>
                {resultado && niveles && shisha && (
                  <motion.div
                    key="resultado"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="px-1 pb-1 pt-7 sm:px-2">
                      <motion.h3
                        initial={{ opacity: 0, filter: "blur(16px)" }}
                        animate={{ opacity: 1, filter: "blur(0px)" }}
                        transition={{ duration: 0.9, delay: 0.1 }}
                        className="titular text-[2.35rem] italic text-oro-claro sm:text-5xl"
                      >
                        {resultado.mezcla.nombre}
                      </motion.h3>
                      <p className="mt-3 text-sm text-hueso/80">
                        {resultado.mezcla.base}, {resultado.mezcla.toque} y {resultado.mezcla.final}
                      </p>

                      <dl className="mt-6 space-y-3">
                        <Perfil nombre="Dulzor" valor={niveles.dulzor} color="bg-oro" />
                        <Perfil nombre="Frescor" valor={niveles.frescor} color="bg-led" />
                        <Perfil nombre="Intensidad" valor={FUERZA[shisha.intensidad ?? 1]} color="bg-brasa" />
                      </dl>
                      <p className="mt-3 text-xs text-niebla">Dulzor y frescor son orientativos.</p>

                      <Boton onClick={pedir} iman={false} className="mt-6 w-full px-3 text-sm sm:text-[15px]">
                        Pedir esta mezcla a mi mesa
                        <span className="tabular-nums opacity-75">{euros(shisha.precio)}</span>
                      </Boton>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** La intensidad sale del tabaco elegido */
const FUERZA = { 1: 33, 2: 66, 3: 100 };
const enPalabras = (n: number, fin = "o") => (n < 36 ? "Baj" : n < 67 ? "Medi" : "Alt") + fin;

function Perfil({ nombre, valor, color }: { nombre: string; valor: number; color: string }) {
  return (
    <div className="grid grid-cols-[5.5rem_1fr_3.2rem] items-center gap-3 text-sm">
      <dt className="text-niebla">{nombre}</dt>
      <dd className="contents">
        <span className="h-1.5 overflow-hidden rounded-full bg-white/8">
          <motion.span className={`block h-full origin-left rounded-full ${color}`} initial={{ scaleX: 0 }} animate={{ scaleX: valor / 100 }} transition={{ duration: 1, delay: 0.25, ease: [0.16, 1, 0.3, 1] }} />
        </span>
        <span className="text-right font-semibold">{enPalabras(valor, nombre === "Intensidad" ? "a" : "o")}</span>
      </dd>
    </div>
  );
}
