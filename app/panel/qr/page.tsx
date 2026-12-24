import type { Metadata } from "next";
import { CodigosQR } from "@/components/panel/CodigosQR";

export const metadata: Metadata = { title: "QR de mesas · Oblivion Lounge", robots: { index: false } };

export default function PaginaQR() {
  return <CodigosQR />;
}
