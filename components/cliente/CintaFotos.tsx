import Image from "next/image";
import { Cinta } from "@/components/ui/Cinta";

const TIRAS: [foto: string, alt: string, ancho: string][][] = [
  [
    ["barra", "Tres cócteles en la barra", "w-[52vw] md:w-[20vw]"],
    ["grabado", "Base de cachimba con grabados", "w-[78vw] md:w-[31vw]"],
    ["gofre-caramelo", "Gofre con caramelo y nata", "w-[52vw] md:w-[20vw]"],
    ["tarta", "Tarta de queso con chocolate caliente", "w-[70vw] md:w-[28vw]"],
    ["cazoletas", "Tres cazoletas de barro", "w-[52vw] md:w-[20vw]"],
    ["relieve", "Pared de relieve con luz turquesa", "w-[84vw] md:w-[36vw]"],
    ["mojito", "Mojito recién removido", "w-[52vw] md:w-[20vw]"],
    ["duo", "Dos cócteles en la barra", "w-[74vw] md:w-[30vw]"],
    ["violeta", "Cachimba violeta y dorada", "w-[52vw] md:w-[20vw]"],
  ],
];

/** Tira de fotos del bar que no para */
export function CintaFotos() {
  return (
    <div className="py-10 md:py-16">
      {TIRAS.map((t, i) => (
        <Cinta key={i} velocidad={1.3}>
          {t.map(([foto, alt, ancho]) => (
            <div key={foto} className={`group relative mr-3 h-[70vw] shrink-0 overflow-hidden rounded-3xl md:mr-5 md:h-[27vw] ${ancho}`}>
              <Image src={`/fotos/${foto}.webp`} alt={alt} fill sizes="(min-width: 768px) 34vw, 84vw" className="object-cover transition-transform duration-[1.4s] ease-humo group-hover:scale-110" />
            </div>
          ))}
        </Cinta>
      ))}
    </div>
  );
}
