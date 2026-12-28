/** Estúdio IA do Marketing (v4): tipos e regras puras da tela, testadas em marketingIa.test.ts. */

export type UsoComercial = "LIVRE" | "LIMITADO" | "NAO_COMERCIAL";
export type EstadoGeracao = "NA_FILA" | "PRONTO" | "FALHOU";

export interface ReceitaIa {
  id: string; nome: string; tipo: "IMAGEM" | "VIDEO"; modelo: string; usoComercial: UsoComercial; aviso: string; bloqueada: boolean;
}
export interface EstudioIa { habilitado: boolean; receitas: ReceitaIa[] }
export interface GeracaoIa {
  id: string; receita: string; tipo: "IMAGEM" | "VIDEO"; prompt: string; estado: EstadoGeracao; aviso: string | null;
  arquivos: number; criadoEm: string;
}

export const PROMPT_MIN = 3;
export const PROMPT_MAX = 1500;

/** Selo da licença de cada modelo: o que a pessoa pode fazer com a peça gerada. */
export const SELO_USO: Record<UsoComercial, { texto: string; classe: string }> = {
  LIVRE: { texto: "Uso comercial liberado", classe: "bg-emerald-100 text-emerald-800" },
  LIMITADO: { texto: "Uso comercial com limite de faturamento", classe: "bg-amber-100 text-amber-800" },
  NAO_COMERCIAL: { texto: "Não permite uso comercial", classe: "bg-red-100 text-red-800" },
};

export const ROTULO_ESTADO: Record<EstadoGeracao, string> = {
  NA_FILA: "Gerando no servidor de IA", PRONTO: "Pronta", FALHOU: "Não foi possível gerar",
};

/** Mensagem de bloqueio do botão Gerar, ou null quando dá para gerar. */
export function motivoParaNaoGerar(estudio: EstudioIa | null, receita: ReceitaIa | undefined, prompt: string): string | null {
  if (!estudio?.habilitado) return "O Estúdio IA ainda não está ligado neste servidor.";
  if (!receita) return "Escolha um modelo.";
  if (receita.bloqueada) return "Este modelo não permite uso comercial e fica bloqueado no Marketing.";
  const tamanho = prompt.trim().replace(/\s+/g, " ").length;
  if (tamanho < PROMPT_MIN) return "Descreva o que gerar.";
  if (tamanho > PROMPT_MAX) return `Use até ${PROMPT_MAX} caracteres.`;
  return null;
}

/** Primeira receita liberada, para já vir marcada. */
export function receitaInicial(receitas: ReceitaIa[]): ReceitaIa | undefined {
  return receitas.find(r => !r.bloqueada);
}

export const temGeracaoNaFila = (lista: GeracaoIa[] | null) => (lista ?? []).some(g => g.estado === "NA_FILA");
