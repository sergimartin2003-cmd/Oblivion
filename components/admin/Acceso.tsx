"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Boton } from "@/components/ui/Boton";
import { llamar } from "./api";

export const campo = "mt-2 h-12 w-full rounded-2xl border border-linea bg-obsidiana px-4 text-base font-normal text-hueso placeholder:text-niebla/70 focus:border-oro focus:outline-none";

/** Pide la contraseña. La primera vez, con el enlace de activación, deja crearla */
export function Acceso({ situacion }: { situacion: "sin-almacen" | "sin-clave" | "fuera" }) {
  const router = useRouter();
  const [enlace, setEnlace] = useState<string | null>(null);
  const [clave, setClave] = useState("");
  const [repetida, setRepetida] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  // Va detrás de la almohadilla para que no quede apuntado en ningún servidor
  useEffect(() => setEnlace(new URLSearchParams(location.hash.slice(1)).get("alta") ?? ""), []);

  const alta = situacion === "sin-clave";
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (alta && clave !== repetida) return setError("Las dos contraseñas no son iguales.");
    setEnviando(true);
    setError("");
    try {
      await llamar(alta ? "alta" : "entrar", alta ? { enlace, clave } : { clave });
      history.replaceState(null, "", location.pathname);
      router.refresh();
    } catch (x) {
      setError((x as Error).message);
      setEnviando(false);
    }
  };

  const aviso = situacion === "sin-almacen" ? "Falta conectar el almacén de la carta en Vercel." : alta && enlace === "" ? "Este panel aún no está activado. Abre el enlace de activación completo para crear la contraseña." : null;
  return (
    <main className="mx-auto flex min-h-[100svh] max-w-sm flex-col justify-center px-5 py-12">
      <p className="titular text-2xl">Oblivion</p>
      <h1 className="titular mt-6 text-4xl">{alta ? "Crea tu contraseña" : "Gestionar la carta"}</h1>
      {aviso ? (
        <p className="mt-4 leading-relaxed text-niebla">{aviso}</p>
      ) : (
        <form onSubmit={enviar} className="mt-5">
          {alta && <p className="mb-5 leading-relaxed text-niebla">Con ella entrarás siempre a cambiar la carta. Al menos 10 letras o números. Guárdala bien: el enlace solo sirve una vez.</p>}
          <input type="text" name="username" autoComplete="username" value="carta-oblivion" readOnly hidden />
          <label className="block text-sm font-semibold">
            Contraseña
            <input type="password" required minLength={alta ? 10 : undefined} autoComplete={alta ? "new-password" : "current-password"} value={clave} onChange={(e) => setClave(e.target.value)} className={campo} />
          </label>
          {alta && (
            <label className="mt-4 block text-sm font-semibold">
              Repítela
              <input type="password" required autoComplete="new-password" value={repetida} onChange={(e) => setRepetida(e.target.value)} className={campo} />
            </label>
          )}
          {error && <p role="alert" className="mt-4 text-sm font-semibold text-brasa">{error}</p>}
          <Boton type="submit" disabled={enviando || !clave} iman={false} className="mt-6 w-full">
            {enviando ? "Un momento…" : alta ? "Crear contraseña y entrar" : "Entrar"}
          </Boton>
        </form>
      )}
    </main>
  );
}
