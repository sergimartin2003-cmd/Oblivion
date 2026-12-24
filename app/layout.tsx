import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { BarProvider } from "@/context/BarProvider";
import { Movimiento } from "@/components/ui/Movimiento";
import { LOCAL } from "@/lib/local";
import "./globals.css";

export const metadata: Metadata = {
  robots: LOCAL.demo ? { index: false, follow: false } : undefined,
  title: "Oblivion Lounge · Cachimbas y copas en Sant Boi",
  description: "Shisha lounge en Sant Boi de Llobregat. Pide desde tu mesa, gira la ruleta de cachimbas y reserva tu sofá.",
};

export const viewport: Viewport = { themeColor: "#0a0a0c", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" data-scroll-behavior="smooth">
      <body className="grano">
        <Movimiento>
          <BarProvider>{children}</BarProvider>
        </Movimiento>
      </body>
    </html>
  );
}
