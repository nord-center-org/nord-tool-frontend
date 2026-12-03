/** Central do bloco de notas (v3): cadernos, planilhas e documentos numa lista só, com filtro e busca. */
export type TipoItemBloco = "CADERNO" | "PLANILHA" | "DOCUMENTO";
export type FiltroBloco = "TODOS" | TipoItemBloco;

export interface ItemBloco { tipo: TipoItemBloco; id: number; titulo: string; cor: string; alteracao: string; detalhe?: string; /** Acadêmico: etiqueta da matéria. */ materia?: string }

interface CadernoLista { id: number; nmTitulo: string; cdCor: string; dhAlteracao: string; qtPaginas: number; nmMateria?: string | null }
interface ArquivoLista { id: number; cdTipo: "PLANILHA" | "DOCUMENTO"; nmTitulo: string; cdCor: string; dhAlteracao: string; nmMateria?: string | null }

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Tudo junto, do mais recente para o mais antigo; o filtro escolhe o tipo e a busca olha o nome (sem acento). */
export function itensDoBloco(cadernos: CadernoLista[], arquivos: ArquivoLista[], filtro: FiltroBloco, busca: string): ItemBloco[] {
  const termo = semAcento(busca.trim());
  const todos: ItemBloco[] = [
    ...cadernos.map(c => ({ tipo: "CADERNO" as const, id: c.id, titulo: c.nmTitulo, cor: c.cdCor, alteracao: c.dhAlteracao, detalhe: `${c.qtPaginas} página${c.qtPaginas === 1 ? "" : "s"}`, materia: c.nmMateria ?? undefined })),
    ...arquivos.map(a => ({ tipo: a.cdTipo, id: a.id, titulo: a.nmTitulo, cor: a.cdCor, alteracao: a.dhAlteracao, materia: a.nmMateria ?? undefined })),
  ];
  return todos
    .filter(i => (filtro === "TODOS" || i.tipo === filtro) && (!termo || semAcento(i.titulo).includes(termo) || (i.materia != null && semAcento(i.materia).includes(termo))))
    .sort((a, b) => b.alteracao.localeCompare(a.alteracao) || a.titulo.localeCompare(b.titulo, "pt-BR"));
}

/** FUNC-08 (Recentes): o que a pessoa abriu, do mais recente para o mais antigo, guardado no aparelho. */
export interface UsoBloco { tipo: TipoItemBloco; id: number; em: number }
export const MAX_USOS = 20;
export const chaveRecentes = (idUsuario: number | string | undefined) => `@NordTool:bloco-notas:recentes:${idUsuario ?? "anonimo"}`;

export function registrarUso(usos: UsoBloco[], tipo: TipoItemBloco, id: number, agora: number): UsoBloco[] {
  return [{ tipo, id, em: agora }, ...usos.filter(u => !(u.tipo === tipo && u.id === id))].slice(0, MAX_USOS);
}

export function lerUsos(texto: string | null): UsoBloco[] {
  try {
    const v = JSON.parse(texto ?? "[]");
    return Array.isArray(v)
      ? v.filter(u => u && ["CADERNO", "PLANILHA", "DOCUMENTO"].includes(u.tipo) && Number.isFinite(u.id) && Number.isFinite(u.em)).slice(0, MAX_USOS)
      : [];
  } catch { return []; }
}

/**
 * Linha "Recentes": primeiro o que foi aberto por último neste aparelho (só o que ainda existe); se faltar, completa
 * com o que foi alterado por último (em qualquer aparelho).
 */
export function recentesDoBloco(todos: ItemBloco[], usos: UsoBloco[], limite = 6): ItemBloco[] {
  const chave = (i: { tipo: TipoItemBloco; id: number }) => `${i.tipo}-${i.id}`;
  const porChave = new Map(todos.map(i => [chave(i), i]));
  const saida: ItemBloco[] = [];
  const visto = new Set<string>();
  for (const u of usos) {
    const i = porChave.get(chave(u));
    if (i && !visto.has(chave(i))) { saida.push(i); visto.add(chave(i)); }
    if (saida.length >= limite) return saida;
  }
  const resto = [...todos].sort((a, b) => b.alteracao.localeCompare(a.alteracao));
  for (const i of resto) {
    if (saida.length >= limite) break;
    if (!visto.has(chave(i))) { saida.push(i); visto.add(chave(i)); }
  }
  return saida;
}
