"use client";
import { motion } from "framer-motion";
import { Fragment } from "react";

/** Titular que aparece como si saliera del humo, palabra a palabra. Lo que va entre *asteriscos* sale en dorado */
export function TituloHumo({ texto, className = "", id }: { texto: string; className?: string; id?: string }) {
  const palabras = texto.split(" ");
  let dorado = false;
  return (
    <h2 id={id} className={`titular ${className}`} aria-label={texto.replaceAll("*", "")}>
      {palabras.map((p, i) => {
        if (p.startsWith("*")) dorado = true;
        const clase = dorado ? "italic text-oro-claro" : "";
        if (p.endsWith("*")) dorado = false;
        return (
          <Fragment key={i}>
            <motion.span
              aria-hidden
              className={`inline-block ${clase}`}
              initial={{ opacity: 0, filter: "blur(18px)", y: 26 }}
              whileInView={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              viewport={{ once: true, margin: "0px 0px -12% 0px" }}
              transition={{ duration: 1.1, delay: i * 0.09, ease: [0.16, 1, 0.3, 1] }}
            >
              {p.replaceAll("*", "")}
            </motion.span>{" "}
          </Fragment>
        );
      })}
    </h2>
  );
}
