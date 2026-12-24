"use client";
/** Todos los sonidos se generan en el navegador: sin archivos, sin licencias. */

let ctx: AudioContext | null = null;
const audio = () => {
  if (typeof window === "undefined" || !("AudioContext" in window)) return null;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
};

function nota(
  a: AudioContext,
  destino: AudioNode,
  { hz, t = 0, dur, vol, tipo = "sine" }: { hz: number; t?: number; dur: number; vol: number; tipo?: OscillatorType },
) {
  const o = a.createOscillator();
  const g = a.createGain();
  const ini = a.currentTime + t;
  o.type = tipo;
  o.frequency.value = hz;
  g.gain.setValueAtTime(0.0001, ini);
  g.gain.exponentialRampToValueAtTime(vol, ini + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, ini + dur);
  o.connect(g).connect(destino);
  o.start(ini);
  o.stop(ini + dur + 0.05);
}

export const activarAudio = () => void audio();

export function clicCarrete() {
  const a = audio();
  if (a) nota(a, a.destination, { hz: 1500, dur: 0.025, vol: 0.018, tipo: "square" });
}

export function topeCarrete(n: number) {
  const a = audio();
  if (!a) return;
  nota(a, a.destination, { hz: 130, dur: 0.16, vol: 0.16, tipo: "triangle" });
  nota(a, a.destination, { hz: [523, 659, 784][n] ?? 784, dur: 0.5, vol: 0.05 });
}

export function acorde() {
  const a = audio();
  if (a) [392, 523, 659, 988].forEach((hz, i) => nota(a, a.destination, { hz, t: i * 0.07, dur: 1.5, vol: 0.045 }));
}

export function timbrePedido() {
  const a = audio();
  if (a) [880, 1174].forEach((hz, i) => nota(a, a.destination, { hz, t: i * 0.14, dur: 0.5, vol: 0.12 }));
}

export function timbreUrgente() {
  const a = audio();
  if (a) [0, 0.18, 0.36].forEach((t) => nota(a, a.destination, { hz: 1046, t, dur: 0.14, vol: 0.16, tipo: "triangle" }));
}

export const vibrar = (p: number | number[]) => {
  try {
    navigator.vibrate?.(p);
  } catch {
    /* sin vibración */
  }
};

/* ---------- Ambiente: acordes lentos, bombo blando y ruido de vinilo ---------- */

const ACORDES = [
  [220, 261.63, 329.63, 493.88],
  [174.61, 220, 261.63, 329.63],
  [146.83, 220, 261.63, 349.23],
  [164.81, 246.94, 293.66, 392],
];
const COMPAS = 3.6;
let parar: (() => void) | null = null;

export function ambiente(encender: boolean) {
  if (!encender) {
    parar?.();
    parar = null;
    return;
  }
  const a = audio();
  if (!a || parar) return;

  const salida = a.createGain();
  salida.gain.setValueAtTime(0.0001, a.currentTime);
  salida.gain.exponentialRampToValueAtTime(0.55, a.currentTime + 2);
  const filtro = a.createBiquadFilter();
  filtro.type = "lowpass";
  filtro.frequency.value = 820;
  filtro.connect(salida).connect(a.destination);

  const buf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.0006 ? 0.7 : 0.035);
  const vinilo = a.createBufferSource();
  const gv = a.createGain();
  vinilo.buffer = buf;
  vinilo.loop = true;
  gv.gain.value = 0.1;
  vinilo.connect(gv).connect(salida);
  vinilo.start();

  let n = 0;
  let siguiente = a.currentTime + 0.1;
  const programar = () => {
    while (siguiente < a.currentTime + 1.2) {
      const base = siguiente;
      ACORDES[n % ACORDES.length].forEach((hz, i) => {
        const o = a.createOscillator();
        const g = a.createGain();
        o.type = "triangle";
        o.frequency.value = hz;
        o.detune.value = (i - 1.5) * 4;
        g.gain.setValueAtTime(0.0001, base);
        g.gain.linearRampToValueAtTime(0.075, base + 0.9);
        g.gain.linearRampToValueAtTime(0.0001, base + COMPAS + 0.7);
        o.connect(g).connect(filtro);
        o.start(base);
        o.stop(base + COMPAS + 0.8);
      });
      [0, 0.5].forEach((k) => {
        const o = a.createOscillator();
        const g = a.createGain();
        const t = base + k * COMPAS;
        o.frequency.setValueAtTime(95, t);
        o.frequency.exponentialRampToValueAtTime(42, t + 0.16);
        g.gain.setValueAtTime(0.3, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
        o.connect(g).connect(salida);
        o.start(t);
        o.stop(t + 0.4);
      });
      siguiente += COMPAS;
      n++;
    }
  };
  programar();
  const reloj = setInterval(programar, 400);
  parar = () => {
    clearInterval(reloj);
    salida.gain.cancelScheduledValues(a.currentTime);
    salida.gain.setTargetAtTime(0.0001, a.currentTime, 0.25);
    setTimeout(() => {
      vinilo.stop();
      salida.disconnect();
    }, 1500);
  };
}
