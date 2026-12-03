import { useMemo } from "react";

import { medirTexto } from "@/react-app/components/design/exportarDesign";
import { useUrlsImagens } from "@/react-app/components/design/useUrlsImagens";
import { imagensDoDesign, svgDoDesign, type Design, type ValoresCampos } from "@/react-app/utils/design";

/** Desenho do design em tamanho de cartão (lista de placas, modelos). */
export default function MiniaturaDesign({ design, campos, carregarImagem, className }: {
  design: Design; campos: ValoresCampos; carregarImagem: (id: number) => Promise<Blob>; className?: string;
}) {
  const ids = useMemo(() => imagensDoDesign(design), [design]);
  const urls = useUrlsImagens(ids, carregarImagem);
  const svg = useMemo(() => svgDoDesign(design, { campos, urlImagem: id => urls[id], medir: medirTexto }), [design, campos, urls]);
  return (
    <div className={`overflow-hidden rounded-lg border border-slate-100 [&>svg]:h-full [&>svg]:w-full ${className ?? ""}`}
      style={{ aspectRatio: `${design.folha.largura} / ${design.folha.altura}` }} dangerouslySetInnerHTML={{ __html: svg }} role="img" aria-label="Prévia do design" />
  );
}
