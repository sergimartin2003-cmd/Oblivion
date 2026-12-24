import type { NextConfig } from "next";

const config: NextConfig = {
  // Evita que Next tome como raíz una carpeta superior con otro lockfile
  turbopack: { root: __dirname },
  async redirects() {
    return [{ source: "/admin", destination: "/panel", permanent: false }];
  },
};

export default config;
