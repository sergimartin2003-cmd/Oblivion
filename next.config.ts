import type { NextConfig } from "next";

const config: NextConfig = {
  // Evita que Next tome como raíz una carpeta superior con otro lockfile
  turbopack: { root: __dirname },
  // El panel de la carta no se enseña en buscadores ni dentro de otras páginas
  async headers() {
    return [{ source: "/admin", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "X-Frame-Options", value: "DENY" }, { key: "Referrer-Policy", value: "no-referrer" }] }];
  },
};

export default config;
