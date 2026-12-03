/**
 * Regras puras do Controle de FVs (FUNC-13): quais ciclos já começaram em cada pavimento (pela grade da Escadinha),
 * status das FVs, a visão por ciclo × pavimento e os filtros. Sem React, testáveis em node.
 */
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
}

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

export interface FiltrosFv { idTorre: number | null; ciclo: string; status: "" | StatusFv; soPendentes: boolean; busca: string; pavimento: string }
export const FILTROS_VAZIOS: FiltrosFv = { idTorre: null, ciclo: "", status: "", soPendentes: false, busca: "", pavimento: "" };

export function filtrar(lista: FvRegistro[], f: FiltrosFv): FvRegistro[] {
  const b = f.busca.trim().toLowerCase();
  return lista.filter(x =>
    (f.idTorre == null || x.idTorre === f.idTorre)
    && (!f.ciclo || x.cdCiclo === f.ciclo)
    && (!f.pavimento || x.cdPavimento === f.pavimento)
    && (!f.status || x.cdStatus === f.status)
    && (!f.soPendentes || pendente(x))
    && (!b || x.nmFv.toLowerCase().includes(b)));
}

export interface CelulaVisao { total: number; pendentes: number; aprovadas: number }

/** Visão por ciclo de uma torre: pavimento → ciclo → contagem (só onde há FV). */
export function visaoPorCiclo(lista: FvRegistro[], idTorre: number): Map<string, Map<string, CelulaVisao>> {
  const m = new Map<string, Map<string, CelulaVisao>>();
  for (const f of lista) {
    if (f.idTorre !== idTorre || f.cdStatus === "CANCELADA") continue;
    const linha = m.get(f.cdPavimento) ?? new Map<string, CelulaVisao>();
    const c = linha.get(f.cdCiclo) ?? { total: 0, pendentes: 0, aprovadas: 0 };
    c.total++;
    if (pendente(f)) c.pendentes++;
    if (f.cdStatus === "APROVADA") c.aprovadas++;
    linha.set(f.cdCiclo, c);
    m.set(f.cdPavimento, linha);
  }
  return m;
}

export function resumo(lista: FvRegistro[]) {
  const c: Record<StatusFv, number> = { PENDENTE_CRIAR: 0, ABERTA: 0, EM_ANDAMENTO: 0, APROVADA: 0, REPROVADA: 0, CANCELADA: 0 };
  for (const f of lista) c[f.cdStatus]++;
  return c;
}

/** Link do Snag aceito pelo backend (http/https). */
export const linkValido = (l: string) => !l.trim() || /^https?:\/\/\S+$/i.test(l.trim());
