/** Acadêmico (FUNC-17): regras puras da tela (sem React, testáveis em node). */

export type TipoAvaliacao = "PROVA" | "ENTREGA" | "TRABALHO";
export type TipoMaterial = "CADERNO" | "PLANILHA" | "DOCUMENTO";

export const ROTULO_TIPO: Record<TipoAvaliacao, string> = { PROVA: "Prova", ENTREGA: "Entrega", TRABALHO: "Trabalho" };

export interface MateriaNova { nmMateria: string; nmProfessor: string | null; nrSemestre: number | null }

const SEMESTRE = /^(?:(\d{1,2})\s*[ºo°ª]?\s*(?:semestre|per[ií]odo|sem\.?)|(?:semestre|per[ií]odo)\s*(\d{1,2}))\s*:?\s*$/i;
const PROFESSOR = /^(?:prof(?:essor|essora|a)?\.?|dr\.?|dra\.?)\s+/i;

const numeroSemestre = (s: string | undefined): number | null => {
  const n = Number(s);
  return Number.isInteger(n) && n >= 1 && n <= 20 ? n : null;
};

/**
 * Lê a grade colada ou digitada: uma matéria por linha. Uma linha "1º semestre" (ou "Semestre 2", "3º período")
 * vale para as matérias de baixo. Na linha, o professor e o semestre podem vir depois de " - ", ";", "|" ou tab:
 * "Cálculo I - Prof. Ana - 1". Números soltos de 1 a 20 são o semestre; o resto, o professor. Linhas repetidas saem.
 */
export function lerGrade(texto: string): MateriaNova[] {
  const saida: MateriaNova[] = [];
  const vistos = new Set<string>();
  let semestreAtual: number | null = null;
  for (const bruta of texto.split(/\r?\n/)) {
    const linha = bruta.replace(/^\s*(?:[-*•·]|\d{1,3}[.)])\s+/, "").trim();
    if (!linha) continue;
    const cab = SEMESTRE.exec(linha);
    if (cab) { semestreAtual = numeroSemestre(cab[1] ?? cab[2]); continue; }
    const partes = linha.split(/\s+[-–—|]\s+|\s*;\s*|\t+/).map(p => p.trim()).filter(Boolean);
    const nome = partes.shift();
    if (!nome) continue;
    let professor: string | null = null;
    let semestre = semestreAtual;
    for (const p of partes) {
      const cabParte = SEMESTRE.exec(p);
      const n = cabParte ? numeroSemestre(cabParte[1] ?? cabParte[2]) : /^\d{1,2}$/.test(p) ? numeroSemestre(p) : null;
      if (n != null) semestre = n;
      else if (!professor) professor = p.replace(PROFESSOR, "").trim() || null;
    }
    const chave = `${nome.toLowerCase()}|${semestre ?? ""}`;
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    saida.push({ nmMateria: nome.slice(0, 120), nmProfessor: professor?.slice(0, 120) ?? null, nrSemestre: semestre });
  }
  return saida;
}

export interface Agrupavel { nrSemestre: number | null; nrOrdem: number; nmMateria: string }

/** As matérias por semestre (sem semestre no fim), na ordem de cada uma. */
export function porSemestre<T extends Agrupavel>(materias: T[]): { semestre: number | null; materias: T[] }[] {
  const grupos = new Map<number | null, T[]>();
  for (const m of materias) grupos.set(m.nrSemestre ?? null, [...(grupos.get(m.nrSemestre ?? null) ?? []), m]);
  return [...grupos.entries()]
    .sort(([a], [b]) => (a == null ? 1 : b == null ? -1 : a - b))
    .map(([semestre, lista]) => ({ semestre, materias: [...lista].sort((x, y) => x.nrOrdem - y.nrOrdem || x.nmMateria.localeCompare(y.nmMateria, "pt-BR")) }));
}

export const nomeDoSemestre = (s: number | null) => (s == null ? "Sem semestre" : `${s}º semestre`);

const DIA_MS = 86_400_000;
const dia = (iso: string) => Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)));

/** Dias de hoje até a data (negativo = já passou). Datas AAAA-MM-DD. */
export const diasAte = (data: string, hoje: string) => Math.round((dia(data) - dia(hoje)) / DIA_MS);

export function rotuloPrazo(data: string, hoje: string): string {
  const d = diasAte(data, hoje);
  if (d === 0) return "hoje";
  if (d === 1) return "amanhã";
  if (d === -1) return "ontem";
  return d > 0 ? `em ${d} dias` : `há ${-d} dias`;
}

export interface AvaliacaoData { dtAvaliacao: string; nmHorario: string | null; nmStatusCronograma: string | null }

/** Próximas (de hoje em diante e não finalizadas no cronograma), da mais perto para a mais longe; o resto em "passadas", da mais recente. */
export function separarAvaliacoes<T extends AvaliacaoData>(lista: T[], hoje: string): { proximas: T[]; passadas: T[] } {
  const chave = (a: T) => `${a.dtAvaliacao} ${a.nmHorario ?? "99:99"}`;
  const proximas = lista.filter(a => a.dtAvaliacao >= hoje && a.nmStatusCronograma !== "finalizada").sort((a, b) => chave(a).localeCompare(chave(b)));
  const passadas = lista.filter(a => !proximas.includes(a)).sort((a, b) => chave(b).localeCompare(chave(a)));
  return { proximas, passadas };
}

export interface MaterialLista { tipo: TipoMaterial; id: number; titulo: string; cor: string; alteracao: string }

/** O que a matéria tem no Bloco de notas (cadernos, planilhas e documentos com a etiqueta dela), do mais recente. */
export function materiaisDaMateria(
  cadernos: { id: number; nmTitulo: string; cdCor: string; dhAlteracao: string; idMateria?: number | null }[],
  arquivos: { id: number; cdTipo: "PLANILHA" | "DOCUMENTO"; nmTitulo: string; cdCor: string; dhAlteracao: string; idMateria?: number | null }[],
  idMateria: number,
): MaterialLista[] {
  return [
    ...cadernos.filter(c => c.idMateria === idMateria).map(c => ({ tipo: "CADERNO" as const, id: c.id, titulo: c.nmTitulo, cor: c.cdCor, alteracao: c.dhAlteracao })),
    ...arquivos.filter(a => a.idMateria === idMateria).map(a => ({ tipo: a.cdTipo, id: a.id, titulo: a.nmTitulo, cor: a.cdCor, alteracao: a.dhAlteracao })),
  ].sort((a, b) => b.alteracao.localeCompare(a.alteracao));
}
