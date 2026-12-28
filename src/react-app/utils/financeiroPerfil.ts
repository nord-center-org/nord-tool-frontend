import type { FinanceiroPerguntaPerfil, PerfilInvestidor } from "@/shared/types";

export const rotuloPerfil: Record<PerfilInvestidor, string> = {
  CONSERVADOR: "Conservador",
  MODERADO: "Moderado",
  ARROJADO: "Arrojado",
};

/** Perguntas ainda sem resposta, na ordem do questionário. */
export function faltando(perguntas: FinanceiroPerguntaPerfil[], respostas: Record<string, string>): FinanceiroPerguntaPerfil[] {
  return perguntas.filter(p => !p.opcoes.some(o => o.cdOpcao === respostas[p.cdPergunta]));
}

/** Só as respostas que existem no questionário (descarta código velho de outra versão das perguntas). */
export function respostasValidas(perguntas: FinanceiroPerguntaPerfil[], respostas: Record<string, string>): Record<string, string> {
  const r: Record<string, string> = {};
  for (const p of perguntas) {
    const v = respostas[p.cdPergunta];
    if (p.opcoes.some(o => o.cdOpcao === v)) r[p.cdPergunta] = v;
  }
  return r;
}
