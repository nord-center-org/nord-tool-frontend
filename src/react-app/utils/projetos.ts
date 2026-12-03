/**
 * Regras puras do Controle de projetos (FUNC-14): busca no TRC, ordem da entrega (1ª, 2ª…), filtros e o dashboard.
 * Sem React, testáveis em node.
 */

export interface PessoaTrc { nmFuncionario: string; nmFuncao: string | null }

export interface EntregaProjeto {
  id: number;
  nmProjeto: string;
  nmDisciplina: string;
  cdFolha: string;
  nmLiberadoPara: string;
  nmFuncao: string | null;
  txObservacao: string | null;
  dhEntrega: string;
  nmUsuario: string | null;
  /** 1 na primeira entrega da folha para a pessoa, 2 na reentrega… (calculado no backend). */
  nrEntrega: number;
}

export interface NovaEntrega { projeto: string; disciplina: string; folha: string; liberadoPara: string; observacao: string }
export const ENTREGA_VAZIA: NovaEntrega = { projeto: "", disciplina: "", folha: "", liberadoPara: "", observacao: "" };

/** Minúsculas, sem acento e sem espaços repetidos. */
export const normalizar = (s: unknown): string =>
  String(s ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();

/** "1ª entrega", "2ª entrega"… */
export const ordinal = (n: number) => `${n}ª entrega`;

/** Pessoas ativas do TRC que combinam com o que foi digitado (nome ou função), as que começam com o termo primeiro. */
export function buscarPessoas(pessoas: PessoaTrc[], termo: string, limite = 8): PessoaTrc[] {
  const t = normalizar(termo);
  if (!t) return pessoas.slice(0, limite);
  const combina = pessoas.filter(p => normalizar(`${p.nmFuncionario} ${p.nmFuncao ?? ""}`).includes(t));
  const comeca = (p: PessoaTrc) => (normalizar(p.nmFuncionario).startsWith(t) ? 0 : 1);
  return combina.sort((a, b) => comeca(a) - comeca(b) || a.nmFuncionario.localeCompare(b.nmFuncionario, "pt-BR")).slice(0, limite);
}

/** A pessoa exata da lista (o "Liberado para" só aceita nome do TRC ativo). */
export const pessoaDaLista = (pessoas: PessoaTrc[], nome: string) => pessoas.find(p => normalizar(p.nmFuncionario) === normalizar(nome)) ?? null;

const chaveFolha = (projeto: string, folha: string) => `${normalizar(projeto)}|${normalizar(folha)}`;

/** Qual será a ordem da próxima entrega desta folha para esta pessoa (para avisar antes de gravar). */
export function proximaEntrega(entregas: EntregaProjeto[], projeto: string, folha: string, pessoa: string): number {
  const k = chaveFolha(projeto, folha), p = normalizar(pessoa);
  return entregas.filter(e => chaveFolha(e.nmProjeto, e.cdFolha) === k && normalizar(e.nmLiberadoPara) === p).length + 1;
}

/** Problema do formulário antes de enviar (o backend valida de novo). */
export function validarEntrega(f: NovaEntrega, pessoas: PessoaTrc[]): string | null {
  if (!f.projeto.trim()) return "Informe o projeto.";
  if (!f.disciplina.trim()) return "Informe a disciplina.";
  if (!f.folha.trim()) return "Informe a folha.";
  if (!f.liberadoPara.trim()) return "Escolha para quem a folha foi liberada.";
  if (!pessoaDaLista(pessoas, f.liberadoPara)) return "Escolha um nome da lista: só quem está ativo no TRC da obra pode receber a folha.";
  return null;
}

export interface FiltrosEntrega { busca: string; projeto: string; disciplina: string; pessoa: string; soReentregas: boolean }
export const FILTROS_VAZIOS: FiltrosEntrega = { busca: "", projeto: "", disciplina: "", pessoa: "", soReentregas: false };

export function filtrar(lista: EntregaProjeto[], f: FiltrosEntrega): EntregaProjeto[] {
  const b = normalizar(f.busca);
  return lista.filter(e =>
    (!b || normalizar(`${e.nmProjeto} ${e.nmDisciplina} ${e.cdFolha} ${e.nmLiberadoPara} ${e.nmFuncao ?? ""}`).includes(b))
    && (!f.projeto || e.nmProjeto === f.projeto)
    && (!f.disciplina || e.nmDisciplina === f.disciplina)
    && (!f.pessoa || e.nmLiberadoPara === f.pessoa)
    && (!f.soReentregas || e.nrEntrega > 1));
}

export function opcoes(lista: EntregaProjeto[], campo: "nmProjeto" | "nmDisciplina" | "nmLiberadoPara"): string[] {
  return [...new Set(lista.map(e => e[campo]).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export interface Contagem { nome: string; total: number }

/** Contagem por um campo, da maior para a menor. Função vazia vira "Sem função". */
export function contarPor(lista: EntregaProjeto[], campo: "nmLiberadoPara" | "nmFuncao" | "nmDisciplina"): Contagem[] {
  const m = new Map<string, number>();
  for (const e of lista) {
    const nome = (e[campo] ?? "").trim() || "Sem função";
    m.set(nome, (m.get(nome) ?? 0) + 1);
  }
  return [...m.entries()].map(([nome, total]) => ({ nome, total })).sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome, "pt-BR"));
}

export interface FolhaReentregue { projeto: string; folha: string; disciplina: string; reentregas: number; maior: number }

/** Folhas com reentrega (alguma pessoa recebeu mais de uma vez), as com mais reentregas primeiro. */
export function folhasComReentrega(lista: EntregaProjeto[]): FolhaReentregue[] {
  const m = new Map<string, FolhaReentregue>();
  for (const e of lista) {
    if (e.nrEntrega <= 1) continue;
    const k = chaveFolha(e.nmProjeto, e.cdFolha);
    const atual = m.get(k) ?? { projeto: e.nmProjeto, folha: e.cdFolha, disciplina: e.nmDisciplina, reentregas: 0, maior: 1 };
    atual.reentregas++;
    atual.maior = Math.max(atual.maior, e.nrEntrega);
    m.set(k, atual);
  }
  return [...m.values()].sort((a, b) => b.reentregas - a.reentregas || b.maior - a.maior || a.folha.localeCompare(b.folha, "pt-BR"));
}

export function resumo(lista: EntregaProjeto[]) {
  return {
    entregas: lista.length,
    projetos: new Set(lista.map(e => normalizar(e.nmProjeto))).size,
    folhas: new Set(lista.map(e => chaveFolha(e.nmProjeto, e.cdFolha))).size,
    reentregas: lista.filter(e => e.nrEntrega > 1).length,
  };
}

export const dataHoraBr = (iso: string) => {
  const [d, h = ""] = iso.split("T");
  return `${d.split("-").reverse().join("/")} ${h.slice(0, 5)}`.trim();
};
