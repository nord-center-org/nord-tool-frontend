import { forwardRef, type ButtonHTMLAttributes } from "react";
import { classeBotao, type TamanhoBotao, type VarianteBotao } from "@/react-app/utils/estiloBotao";

interface BotaoProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBotao;
  tamanho?: TamanhoBotao;
  /** Botão só com ícone: quadrado. Exige aria-label (ver docs/PADRAO_VISUAL.md). */
  soIcone?: boolean;
  largo?: boolean;
}

/** Botão padrão do NordTool (interface base v2): 40px, rounded-xl, primária azul, perigo vermelho. */
const Botao = forwardRef<HTMLButtonElement, BotaoProps>(function Botao(
  { variante, tamanho, soIcone, largo, className = "", type = "button", ...resto }, ref,
) {
  return <button ref={ref} type={type} className={`${classeBotao({ variante, tamanho, soIcone, largo })} ${className}`.trim()} {...resto} />;
});

export default Botao;
