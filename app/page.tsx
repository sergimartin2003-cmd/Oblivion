import { Barra } from "@/components/cliente/Barra";
import { Carrito } from "@/components/cliente/Carrito";
import { Carta } from "@/components/cliente/Carta";
import { CintaFotos } from "@/components/cliente/CintaFotos";
import { Estela } from "@/components/cliente/Estela";
import { Hero } from "@/components/cliente/Hero";
import { Local, Pie } from "@/components/cliente/Local";
import { Nav } from "@/components/cliente/Nav";
import { Noche } from "@/components/cliente/Noche";
import { Reservados } from "@/components/cliente/Reservados";
import { Ruleta } from "@/components/cliente/Ruleta";
import { Sabores } from "@/components/cliente/Sabores";
import { SelectorMesa } from "@/components/cliente/SelectorMesa";
import { ClienteProvider } from "@/context/ClienteProvider";

export default function Inicio() {
  return (
    <ClienteProvider>
      <Nav />
      <main>
        <Hero />
        <Sabores />
        <Ruleta />
        <Carta />
        <Noche />
        <Reservados />
        <CintaFotos />
        <Local />
      </main>
      <Pie />
      <Barra />
      <Carrito />
      <SelectorMesa />
      <Estela />
    </ClienteProvider>
  );
}
