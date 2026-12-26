import { Barra } from "@/components/cliente/Barra";
import { Carrito } from "@/components/cliente/Carrito";
import { Carta } from "@/components/cliente/Carta";
import { CintaFotos } from "@/components/cliente/CintaFotos";
import { Estela } from "@/components/cliente/Estela";
import { Hero } from "@/components/cliente/Hero";
import { Local, Pie } from "@/components/cliente/Local";
import { Nav } from "@/components/cliente/Nav";
import { Noche } from "@/components/cliente/Noche";
import { Personalizar } from "@/components/cliente/Personalizar";
import { Reservados } from "@/components/cliente/Reservados";
import { Ruleta } from "@/components/cliente/Ruleta";
import { Sabores } from "@/components/cliente/Sabores";
import { SelectorMesa } from "@/components/cliente/SelectorMesa";
import { ClienteProvider } from "@/context/ClienteProvider";
import { MenuProvider } from "@/context/MenuProvider";
import { cartaActual } from "@/lib/servidor/almacen";

// Se rehace en cuanto el panel cambia algo. Esto es solo por si el almacén fallara en ese momento
export const revalidate = 300;

export default async function Inicio() {
  return (
    <MenuProvider inicial={await cartaActual()}>
      <ClienteProvider>
        <Nav />
        <main>
          <Hero />
          <Sabores />
          <Carta />
          <Ruleta />
          <Noche />
          <Reservados />
          <CintaFotos />
          <Local />
        </main>
        <Pie />
        <Barra />
        <Carrito />
        <Personalizar />
        <SelectorMesa />
        <Estela />
      </ClienteProvider>
    </MenuProvider>
  );
}
