/** Mapeamento de pendências, subaba Apartamentos: regras puras (apartamento → pavimento da Escadinha, marcações). */
import type { Lado, Pavimento } from "./escadinha.ts";

export type SituacaoMarcacao = "CONCLUIDA" | "PENDENCIA";

export interface MarcacaoApartamento {
  id: number;
  idApartamento: number;
  idTorre: number;
  /** pavimento|lado|atividade */
  cdCelula: string;
  nmAtividade: string;
  cdSituacao: SituacaoMarcacao;
  txDescricao: string | null;
  temFoto: boolean;
  nmUsuario: string | null;
  dhCriacao: string;
}

export interface ResumoApartamento {
  idApartamento: number;
  qtPendencias: number;
  qtConcluidas: number;
  dhUltimo: string | null;
}

/** Andar pelo código do apartamento: "N1-102" → 1, "T2-1504" → 15, "M1-003" → 0. Sem número reconhecível, null. */
export function andarDoApartamento(nome: string): number | null {
  const m = /(\d{3,4})\s*$/.exec(nome.trim());
  if (!m) return null;
  return Math.floor(Number(m[1]) / 100);
}

/** Pavimento da Escadinha do andar: 0 = térreo; n = o pavimento tipo cujo id/sigla/nome traz o número n. */
export function pavimentoDoAndar(pavimentos: Pavimento[], andar: number | null): Pavimento | null {
  if (andar === null) return null;
  if (andar === 0) return pavimentos.find(p => p.tipo === "terreo") ?? null;
  const numero = (t: string) => { const m = /(\d+)/.exec(t); return m ? Number(m[1]) : null; };
  return pavimentos.find(p => p.tipo !== "subsolo" && p.tipo !== "barrilete" && [p.id, p.sigla, p.nome].some(t => numero(t) === andar)) ?? null;
}

/** Onde o apartamento foi marcado da última vez (torre, pavimento e lado), para abrir no mesmo lugar. */
export function ultimoLugar(marcacoes: MarcacaoApartamento[]): { idTorre: number; idPavimento: string; lado: Lado } | null {
  const m = [...marcacoes].sort((a, b) => b.dhCriacao.localeCompare(a.dhCriacao) || b.id - a.id)[0];
  if (!m) return null;
  const [idPavimento, lado] = m.cdCelula.split("|");
  return lado === "A" || lado === "B" ? { idTorre: m.idTorre, idPavimento, lado } : null;
}

/** Última marcação de cada célula (a que vale para "pendência aberta"). */
export function ultimaPorCelula(marcacoes: MarcacaoApartamento[], idTorre: number): Map<string, MarcacaoApartamento> {
  const saida = new Map<string, MarcacaoApartamento>();
  for (const m of [...marcacoes].sort((a, b) => a.dhCriacao.localeCompare(b.dhCriacao) || a.id - b.id)) {
    if (m.idTorre === idTorre) saida.set(m.cdCelula, m);
  }
  return saida;
}

/** dd/mm hh:mm a partir de AAAA-MM-DDThh:mm:ss (já no horário de São Paulo). */
export const quando = (dh: string) => `${dh.slice(8, 10)}/${dh.slice(5, 7)} ${dh.slice(11, 16)}`;
