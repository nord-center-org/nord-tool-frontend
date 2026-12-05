import type { ReactNode } from "react";
import { classeSegmento } from "@/react-app/utils/estiloBotao";

interface Opcao<T extends string> { valor: T; rotulo: ReactNode }

/** Seletor segmentado (uma opção por vez), com a semântica de grupo de rádio (interface base v2). */
export default function Segmentado<T extends string>({ rotulo, opcoes, valor, onChange, className = "" }: {
  rotulo: string; opcoes: Opcao<T>[]; valor: T; onChange: (v: T) => void; className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={rotulo} className={`flex flex-wrap gap-1.5 ${className}`.trim()}>
      {opcoes.map(o => (
        <button key={o.valor || "todos"} type="button" role="radio" aria-checked={valor === o.valor} onClick={() => onChange(o.valor)}
          className={classeSegmento(valor === o.valor)}>
          {o.rotulo}
        </button>
      ))}
    </div>
  );
}
