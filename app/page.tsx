import { Barra } from "@/components/cliente/Barra";
import { Carrito } from "@/components/cliente/Carrito";
import { Carta } from "@/components/cliente/Carta";
import { Hero } from "@/components/cliente/Hero";
import { Local, Pie } from "@/components/cliente/Local";
import { Nav } from "@/components/cliente/Nav";
import { Reservados } from "@/components/cliente/Reservados";
import { Ruleta } from "@/components/cliente/Ruleta";
import { SelectorMesa } from "@/components/cliente/SelectorMesa";
import { ClienteProvider } from "@/context/ClienteProvider";

export default function Inicio() {
  return (
    <ClienteProvider>
      <Nav />
      <main>
        <Hero />
        <Ruleta />
        <Carta />
        <Reservados />
        <Local />
      </main>
      <Pie />
      <Barra />
      <Carrito />
      <SelectorMesa />
    </ClienteProvider>
  );
}
