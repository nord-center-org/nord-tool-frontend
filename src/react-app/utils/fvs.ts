/**
 * Regras puras do Controle de FVs (FUNC-13): quais ciclos já começaram em cada pavimento (pela grade da Escadinha),
 * status das FVs, a visão por ciclo × pavimento, os filtros, os dias de pendência, o histórico e a exportação.
 * Sem React, testáveis em node.
 */
import * as XLSX from "xlsx";
import type { Grade, ModeloEscadinha, StatusMarcado } from "./escadinhaCury";

export type StatusFv = "PENDENTE_CRIAR" | "ABERTA" | "EM_ANDAMENTO" | "APROVADA" | "REPROVADA" | "CANCELADA";

export const STATUS_FV: { id: StatusFv; rotulo: string; classe: string }[] = [
  { id: "PENDENTE_CRIAR", rotulo: "Pendente criar", classe: "bg-red-50 text-red-700 ring-1 ring-red-200" },
  { id: "ABERTA", rotulo: "Aberta", classe: "bg-blue-50 text-[#1A35E6]" },
  { id: "EM_ANDAMENTO", rotulo: "Em andamento", classe: "bg-amber-50 text-amber-700" },
  { id: "APROVADA", rotulo: "Aprovada", classe: "bg-teal-50 text-teal-700" },
  { id: "REPROVADA", rotulo: "Reprovada", classe: "bg-orange-50 text-orange-700" },
  { id: "CANCELADA", rotulo: "Cancelada", classe: "bg-slate-100 text-slate-500" },
];
export const ROTULO_STATUS_FV = Object.fromEntries(STATUS_FV.map(s => [s.id, s.rotulo])) as Record<StatusFv, string>;

export interface FvRegistro {
  id: number;
  idTorre: number;
  nmTorre: string;
  cdPavimento: string;
  cdCiclo: string;
  nmFv: string;
  txLink: string | null;
  cdStatus: StatusFv;
  automatica: boolean;
  nmUsuario: string | null;
  dhCriacao: string;
  dhAtualizacao: string;
  /** FV original quando esta é uma reinspeção (v2). */
  idFvOrigem?: number | null;
}

/** Linha do histórico da FV (v2). */
export interface EventoFv {
  cdEvento: "CRIACAO" | "LINK" | "STATUS" | "REINSPECAO";
  cdStatusDe: StatusFv | null;
  cdStatusPara: StatusFv;
  txLink: string | null;
  txObservacao: string | null;
  nmUsuario: string | null;
  dhEvento: string;
}

/** Resultado do status em lote (v2): quais FVs passaram e quais ficaram de fora, com o motivo. */
export interface StatusEmLote { atualizadas: number[]; recusadas: { id: number; nmFv: string | null; motivo: string }[] }

export interface ConfigCiclo { cdCiclo: string; fvs: string[] }
export interface InicioCiclo { idTorre: number; pavimento: string; ciclo: string }

/** Marcações que contam como "o ciclo começou" no pavimento: executado, em execução e em execução atrasada. */
const INICIADO: ReadonlySet<StatusMarcado> = new Set<StatusMarcado>(["E", "X", "O"]);

/**
 * Ciclos já iniciados em cada pavimento de uma torre: basta uma atividade do ciclo marcada (em qualquer lado).
 * O backend grava o início uma única vez e cria as FVs pendentes da configuração daquele momento.
 */
export function ciclosIniciados(modelo: ModeloEscadinha, idTorre: number, grade: Grade): InicioCiclo[] {
  const cicloDaAtividade = new Map<string, string>();
  for (const c of modelo.ciclos) for (const a of c.atividades) cicloDaAtividade.set(a.id, c.id);
  const vistos = new Set<string>();
  const r: InicioCiclo[] = [];
  for (const [chave, celula] of Object.entries(grade)) {
    if (!celula || !INICIADO.has(celula.s)) continue;
    const [pavimento, , atividade] = chave.split("|");
    const ciclo = cicloDaAtividade.get(atividade);
    if (!pavimento || !ciclo) continue;
    const k = `${pavimento}|${ciclo}`;
    if (vistos.has(k)) continue;
    vistos.add(k);
    r.push({ idTorre, pavimento, ciclo });
  }
  return r;
}

/** Lê a lista "uma FV por linha" do modal Configurar: sem vazios e sem repetir (ignorando maiúsculas). */
export function lerListaFvs(texto: string): string[] {
  const vistos = new Set<string>();
  const r: string[] = [];
  for (const linha of texto.split(/\r?\n/)) {
    const nome = linha.replace(/\s+/g, " ").trim();
    if (!nome || vistos.has(nome.toLowerCase())) continue;
    vistos.add(nome.toLowerCase());
    r.push(nome);
  }
  return r;
}

export const pendente = (f: Pick<FvRegistro, "cdStatus">) => f.cdStatus === "PENDENTE_CRIAR";

/** Sem link do Snag só valem Pendente criar e Cancelada (o backend recusa os outros). */
export const STATUS_SEM_LINK: StatusFv[] = ["PENDENTE_CRIAR", "CANCELADA"];
export const statusPermitidos = (link: string): StatusFv[] => (link.trim() ? STATUS_FV.map(s => s.id) : STATUS_SEM_LINK);

/** Duas listas iguais na mesma ordem (para saber se a lista do ciclo mudou sem salvar). */
export const mesmaLista = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/** Move o item da posição i uma casa para cima (-1) ou para baixo (+1); fora dos limites, devolve a mesma lista. */
export function mover<T>(lista: T[], i: number, passo: -1 | 1): T[] {
  const j = i + passo;
  if (i < 0 || i >= lista.length || j < 0 || j >= lista.length) return lista;
  const r = [...lista];
  [r[i], r[j]] = [r[j], r[i]];
  return r;
}

/** Meia-noite (em ms) do dia local de `d`; dhCriacao já vem no horário de Brasília. */
const diaDe = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());

/** Há quantos dias a FV está pendente de criar (pela data de criação); nulo se ela não está pendente. */
export function diasPendente(f: Pick<FvRegistro, "cdStatus" | "dhCriacao">, hoje: Date): number | null {
  if (!pendente(f)) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(f.dhCriacao ?? "");
  if (!m) return null;
  const criada = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Math.max(0, Math.round((diaDe(hoje) - criada) / 86_400_000));
}

export function textoDiasPendente(dias: number): string {
  if (dias <= 0) return "pendente desde hoje";
  return `pendente há ${dias} dia${dias === 1 ? "" : "s"}`;
}

/** Aviso da sincronização com a Escadinha, com o verbo concordando com o número de ciclos. */
export function avisoInicios(novos: number, pendencias: number): string {
  const ciclos = novos === 1 ? "1 ciclo começou" : `${novos} ciclos começaram`;
  const fvs = pendencias === 1 ? "1 FV pendente" : `${pendencias} FVs pendentes`;
  return `${ciclos} na Escadinha: ${fvs} de criar.`;
}

export interface FiltrosFv { idTorre: number | null; ciclo: string; status: "" | StatusFv; soPendentes: boolean; busca: string; pavimento: string }
export const FILTROS_VAZIOS: FiltrosFv = { idTorre: null, ciclo: "", status: "", soPendentes: false, busca: "", pavimento: "" };

/** Filtra a lista; com "Só pendentes", ordena das pendências mais antigas para as mais novas (v2). */
export function filtrar(lista: FvRegistro[], f: FiltrosFv): FvRegistro[] {
  const b = f.busca.trim().toLowerCase();
  const r = lista.filter(x =>
    (f.idTorre == null || x.idTorre === f.idTorre)
    && (!f.ciclo || x.cdCiclo === f.ciclo)
    && (!f.pavimento || x.cdPavimento === f.pavimento)
    && (!f.status || x.cdStatus === f.status)
    && (!f.soPendentes || pendente(x))
    && (!b || x.nmFv.toLowerCase().includes(b)));
  return f.soPendentes ? [...r].sort((a, c) => (a.dhCriacao ?? "").localeCompare(c.dhCriacao ?? "")) : r;
}

/** FV original da cadeia de reinspeções (a própria FV, se não for reinspeção). */
export const origemDa = (f: Pick<FvRegistro, "id" | "idFvOrigem">) => f.idFvOrigem ?? f.id;

/** Originais cuja reprovação já foi resolvida: alguma reinspeção delas está aprovada. */
export function origensResolvidas(lista: FvRegistro[]): Set<number> {
  const r = new Set<number>();
  for (const f of lista) if (f.idFvOrigem != null && f.cdStatus === "APROVADA") r.add(f.idFvOrigem);
  return r;
}

/** Reprovada que ainda pesa: sem reinspeção aprovada na cadeia dela. */
export const reprovadaEmAberto = (f: FvRegistro, resolvidas: Set<number>) => f.cdStatus === "REPROVADA" && !resolvidas.has(origemDa(f));

/** "Abrir reinspeção" só numa reprovada cuja cadeia não tem reinspeção em aberto nem aprovada. */
export function podeAbrirReinspecao(f: FvRegistro, lista: FvRegistro[]): boolean {
  if (f.cdStatus !== "REPROVADA") return false;
  const origem = origemDa(f);
  return !lista.some(x => x.idFvOrigem === origem && x.cdStatus !== "REPROVADA" && x.cdStatus !== "CANCELADA");
}

export interface CelulaVisao { total: number; pendentes: number; aprovadas: number; reprovadas: number }

/**
 * Visão por ciclo de uma torre: pavimento → ciclo → contagem (só onde há FV). Canceladas não contam; uma reprovada
 * cuja reinspeção foi aprovada também não (a célula volta a ficar verde).
 */
export function visaoPorCiclo(lista: FvRegistro[], idTorre: number): Map<string, Map<string, CelulaVisao>> {
  const resolvidas = origensResolvidas(lista);
  const m = new Map<string, Map<string, CelulaVisao>>();
  for (const f of lista) {
    if (f.idTorre !== idTorre || f.cdStatus === "CANCELADA") continue;
    if (f.cdStatus === "REPROVADA" && !reprovadaEmAberto(f, resolvidas)) continue;
    const linha = m.get(f.cdPavimento) ?? new Map<string, CelulaVisao>();
    const c = linha.get(f.cdCiclo) ?? { total: 0, pendentes: 0, aprovadas: 0, reprovadas: 0 };
    c.total++;
    if (pendente(f)) c.pendentes++;
    if (f.cdStatus === "APROVADA") c.aprovadas++;
    if (f.cdStatus === "REPROVADA") c.reprovadas++;
    linha.set(f.cdCiclo, c);
    m.set(f.cdPavimento, linha);
  }
  return m;
}

export type CorCelula = "vermelho" | "verde" | "azul";

/** Pendente ou reprovada = vermelho; todas aprovadas = verde; o resto (abertas, em andamento) = azul. */
export function corDaCelula(c: CelulaVisao): CorCelula {
  if (c.pendentes > 0 || c.reprovadas > 0) return "vermelho";
  return c.total > 0 && c.aprovadas === c.total ? "verde" : "azul";
}

/** O texto da célula diz o que pesa mais: reprovadas, depois pendentes. */
export function textoDaCelula(c: CelulaVisao): string {
  if (c.reprovadas) return `${c.reprovadas} reprovada${c.reprovadas > 1 ? "s" : ""}`;
  if (c.pendentes) return `${c.pendentes} pendente${c.pendentes > 1 ? "s" : ""}`;
  return `${c.total} ok`;
}

/** Pendentes de criar e reprovadas em aberto (as que cobram a equipe), para os botões de torre e "Obra toda". */
export function pendenciasDe(lista: FvRegistro[]): { pendentes: number; reprovadas: number } {
  const resolvidas = origensResolvidas(lista);
  let pendentes = 0;
  let reprovadas = 0;
  for (const f of lista) {
    if (pendente(f)) pendentes++;
    else if (reprovadaEmAberto(f, resolvidas)) reprovadas++;
  }
  return { pendentes, reprovadas };
}

export function resumo(lista: FvRegistro[]) {
  const c: Record<StatusFv, number> = { PENDENTE_CRIAR: 0, ABERTA: 0, EM_ANDAMENTO: 0, APROVADA: 0, REPROVADA: 0, CANCELADA: 0 };
  for (const f of lista) c[f.cdStatus]++;
  return c;
}

/** Link do Snag aceito pelo backend (http/https). */
export const linkValido = (l: string) => !l.trim() || /^https?:\/\/\S+$/i.test(l.trim());

/** "2026-12-01T14:32:00" → "01/12 14:32" (horário de Brasília, como vem do backend). */
export function dataHoraCurta(dh: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(dh ?? "");
  return m ? `${m[3]}/${m[2]} ${m[4]}:${m[5]}` : dh;
}

/** Frase de uma linha do histórico, ex.: "Aprovada por Nicolas" ou "Aberta · link colado por Maria". */
export function textoEvento(e: EventoFv, automatica: boolean): string {
  const por = e.nmUsuario ? ` por ${e.nmUsuario}` : "";
  switch (e.cdEvento) {
    case "CRIACAO":
      if (e.txObservacao) return `${e.txObservacao}${por}`;
      return automatica ? "Criada pelo início do ciclo" : `Cadastrada${por}`;
    case "LINK":
      return `Link do Snag ${e.txLink ? "trocado" : "removido"}${por}`;
    case "REINSPECAO":
      return `Reinspeção aberta${e.txObservacao ? `: ${e.txObservacao}` : ""}${por}`;
    default: {
      const rotulo = ROTULO_STATUS_FV[e.cdStatusPara] ?? e.cdStatusPara;
      const colou = e.cdStatusDe === "PENDENTE_CRIAR" && e.txLink && e.cdStatusPara !== "CANCELADA" ? " · link colado" : "";
      const motivo = e.cdStatusPara === "CANCELADA" && e.txObservacao ? `: ${e.txObservacao}` : "";
      return `${rotulo}${colou}${por}${motivo}`;
    }
  }
}

/** Resumo do status em lote: quantas passaram e quais ficaram de fora, agrupadas pelo motivo. */
export function resumoLote(r: StatusEmLote): string {
  const n = r.atualizadas.length;
  const partes = [`${n} FV${n === 1 ? "" : "s"} atualizada${n === 1 ? "" : "s"}.`];
  const porMotivo = new Map<string, string[]>();
  for (const x of r.recusadas) porMotivo.set(x.motivo, [...(porMotivo.get(x.motivo) ?? []), x.nmFv ?? `#${x.id}`]);
  for (const [motivo, nomes] of porMotivo) {
    partes.push(`${nomes.length} ${nomes.length === 1 ? "ficou" : "ficaram"} de fora (${motivo}): ${nomes.join(", ")}.`);
  }
  return partes.join(" ");
}

/** Como mostrar os nomes na exportação (a tela já sabe resolver torre, pavimento e ciclo). */
export interface NomesFv {
  pavimento: (idTorre: number, id: string) => string;
  /** Pavimentos da torre na ordem da tela (de cima para baixo). */
  pavimentos: (idTorre: number) => { id: string; nome: string }[];
  ciclos: { id: string; nome: string }[];
}

/** Linhas da aba "FVs" da planilha: as FVs filtradas, com os dias de pendência. */
export function linhasExportacao(lista: FvRegistro[], nomes: NomesFv, hoje: Date): Record<string, string | number>[] {
  const ciclo = (id: string) => nomes.ciclos.find(c => c.id === id)?.nome ?? id;
  return lista.map(f => ({
    Torre: f.nmTorre,
    Pavimento: nomes.pavimento(f.idTorre, f.cdPavimento),
    Ciclo: ciclo(f.cdCiclo),
    FV: f.nmFv,
    Status: ROTULO_STATUS_FV[f.cdStatus] ?? f.cdStatus,
    "Link do Snag": f.txLink ?? "",
    "Dias pendente": diasPendente(f, hoje) ?? "",
    Origem: f.idFvOrigem != null ? "Reinspeção" : f.automatica ? "Início do ciclo" : "Manual",
    "Último usuário": f.nmUsuario ?? "",
  }));
}

/** Aba "Visão por ciclo": torre e pavimento nas linhas, ciclos nas colunas, com o mesmo texto das células da tela. */
export function linhasVisao(lista: FvRegistro[], nomes: NomesFv): (string | number)[][] {
  const torres = [...new Map(lista.map(f => [f.idTorre, f.nmTorre])).entries()];
  const linhas: (string | number)[][] = [];
  const ciclosUsados = nomes.ciclos.filter(c => lista.some(f => f.cdCiclo === c.id && f.cdStatus !== "CANCELADA"));
  linhas.push(["Torre", "Pavimento", ...ciclosUsados.map(c => c.nome)]);
  for (const [idTorre, nmTorre] of torres) {
    const visao = visaoPorCiclo(lista, idTorre);
    const ordem = nomes.pavimentos(idTorre).map(p => p.id);
    const pavs = [...visao.keys()].sort((a, b) => (ordem.indexOf(a) + 1 || 1e9) - (ordem.indexOf(b) + 1 || 1e9));
    for (const p of pavs) {
      linhas.push([nmTorre, nomes.pavimento(idTorre, p), ...ciclosUsados.map(c => {
        const v = visao.get(p)?.get(c.id);
        return v ? textoDaCelula(v) : "";
      })]);
    }
  }
  return linhas;
}

/** Gera e baixa o .xlsx com as FVs filtradas e a visão por ciclo, a partir da lista já carregada na tela. */
export function exportarFvs(lista: FvRegistro[], nomes: NomesFv, hoje: Date, arquivo = "NordTool_FVs.xlsx"): void {
  const livro = XLSX.utils.book_new();
  const cabecalho = ["Torre", "Pavimento", "Ciclo", "FV", "Status", "Link do Snag", "Dias pendente", "Origem", "Último usuário"];
  XLSX.utils.book_append_sheet(livro, XLSX.utils.json_to_sheet(linhasExportacao(lista, nomes, hoje), { header: cabecalho }), "FVs");
  XLSX.utils.book_append_sheet(livro, XLSX.utils.aoa_to_sheet(linhasVisao(lista, nomes)), "Visão por ciclo");
  XLSX.writeFile(livro, arquivo);
}
