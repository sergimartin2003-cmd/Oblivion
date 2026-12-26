/** Llama al servidor del panel. Devuelve lo que contesta, o lanza un error que se puede enseñar tal cual */
export async function llamar<T>(accion: "alta" | "entrar" | "salir" | "carta", datos: object = {}): Promise<T> {
  let r: Response;
  try {
    r = await fetch(`/api/admin/${accion}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos) });
  } catch {
    throw new Error("Sin conexión. Comprueba internet y prueba otra vez.");
  }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error ?? "Algo ha fallado. Prueba otra vez.");
  return d as T;
}
