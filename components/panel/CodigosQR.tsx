"use client";
import { ArrowLeft, Printer } from "lucide-react";
import Link from "next/link";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { LOCAL } from "@/lib/local";
import { PENDIENTE } from "@/lib/pendiente";

/** Un QR por mesa que abre la carta con la mesa ya puesta. Se imprime tal cual */
export function CodigosQR() {
  const [codigos, setCodigos] = useState<string[]>([]);
  useEffect(() => {
    let vivo = true;
    Promise.all(
      Array.from({ length: LOCAL.mesas }, (_, i) =>
        QRCode.toString(`${window.location.origin}/?mesa=${i + 1}`, { type: "svg", margin: 0, errorCorrectionLevel: "M" }),
      ),
    ).then((c) => vivo && setCodigos(c));
    return () => {
      vivo = false;
    };
  }, []);

  return (
    <main className="mx-auto max-w-5xl px-5 py-8 print:p-0">
      <div className="no-imprimir mb-8 flex flex-wrap items-center gap-4">
        <Link href="/panel" className="flex min-h-11 items-center gap-2 text-sm font-semibold text-niebla hover:text-hueso">
          <ArrowLeft size={17} aria-hidden /> Panel
        </Link>
        <h1 className="titular text-4xl">QR de las mesas</h1>
        <button type="button" onClick={() => window.print()} className="ml-auto flex min-h-11 items-center gap-2 rounded-full bg-oro px-5 text-sm font-bold text-obsidiana hover:bg-oro-claro">
          <Printer size={17} aria-hidden /> Imprimir
        </button>
      </div>
      {!LOCAL.mesasConfirmadas && <p className="no-imprimir -mt-4 mb-6 text-sm text-niebla">Cuántas mesas hay: <span className="font-semibold text-oro-claro">{PENDIENTE}</span></p>}
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 print:grid-cols-3 print:gap-6">
        {codigos.map((svg, i) => (
          <li key={i} className="break-inside-avoid rounded-3xl bg-hueso p-5 text-center text-obsidiana print:border print:border-black/20">
            <p className="titular text-xl">Oblivion</p>
            <div className="mx-auto my-4 w-full [&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
            <p className="text-2xl font-extrabold">Mesa {i + 1}</p>
            <p className="mt-1.5 text-xs">Escanea y pide sin levantarte</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
