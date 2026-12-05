// Interface base v2: as classes dos botões ficam num lugar só (docs/PADRAO_VISUAL.md), para as telas pararem de
// misturar 6 tons de azul, 5 raios e alturas de 24 a 44px. Os componentes de components/ui só montam estas classes.

export type VarianteBotao = "primaria" | "secundaria" | "perigo" | "fantasma";
export type TamanhoBotao = "normal" | "compacto";

const VARIANTE: Record<VarianteBotao, string> = {
  primaria: "bg-blue-600 text-white shadow-sm hover:bg-blue-700",
  secundaria: "border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50",
  perigo: "bg-red-600 text-white shadow-sm hover:bg-red-700",
  fantasma: "text-slate-600 hover:bg-slate-100 hover:text-slate-800",
};

// Normal = 40px (alvo de toque do padrão). Compacto = 32px no computador; no celular a regra global de toque
// (index.css, ponteiro grosso) sobe para 40px.
const ALTURA: Record<TamanhoBotao, { texto: string; icone: string }> = {
  normal: { texto: "h-10 px-4", icone: "h-10 w-10" },
  compacto: { texto: "h-8 px-3", icone: "h-8 w-8" },
};

export function classeBotao({ variante = "secundaria", tamanho = "normal", soIcone = false, largo = false }: {
  variante?: VarianteBotao; tamanho?: TamanhoBotao; soIcone?: boolean; largo?: boolean;
} = {}): string {
  const altura = soIcone ? ALTURA[tamanho].icone : ALTURA[tamanho].texto;
  return [
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-xl text-sm font-bold transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-50",
    altura,
    VARIANTE[variante],
    largo ? "w-full" : "",
  ].filter(Boolean).join(" ");
}

/** Opção de um seletor segmentado (filtros "Todos / Ativos / Inativos", modo de exibição…). */
export function classeSegmento(ativo: boolean): string {
  return [
    "inline-flex h-8 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors",
    ativo ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
  ].join(" ");
}
