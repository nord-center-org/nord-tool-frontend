import { NICHOS, GRUPOS_TRANSVERSAIS, type GrupoCatalogo, type IdentidadeNicho } from "./nichos.ts";
import type { CardDoGrupo } from "./nichos.ts";
export type { ItemNavegacao, CardDoGrupo } from "./nichos.ts";
export interface GrupoNavegacao extends GrupoCatalogo { nicho?: IdentidadeNicho }

/** Menu e início derivam do mesmo catálogo. Nenhuma rota se repete. */
export const GRUPOS_NAVEGACAO: GrupoNavegacao[] = [
  ...GRUPOS_TRANSVERSAIS.slice(0, 2),
  ...NICHOS.flatMap(({ grupos, ...nicho }) => grupos.map(g => ({ ...g, nicho }))),
  ...GRUPOS_TRANSVERSAIS.slice(2),
];

/** Grupos que viram card no início (Visão Geral e Ajuda ficam só no menu). */
export const CARDS_DO_INICIO: Record<string, CardDoGrupo> = Object.fromEntries(
  GRUPOS_NAVEGACAO.flatMap(g => g.visual ? [[g.title, g.visual] as const] : []),
);

/** Só os grupos e telas que a pessoa pode abrir; grupo vazio some. */
export function gruposPermitidos(grupos: GrupoNavegacao[], pode: (path: string) => boolean): GrupoNavegacao[] {
  return grupos
    .map(g => ({ ...g, items: g.items.filter(i => pode(i.path)) }))
    .filter(g => g.items.length > 0);
}

/** Texto do card: os nomes das telas do grupo, no máximo quatro, com "e mais N" no fim. */
export function descricaoDoGrupo(grupo: GrupoNavegacao, maximo = 4): string {
  const nomes = grupo.items.map(i => i.label);
  if (nomes.length === 0) return "Nenhuma tela liberada";
  if (nomes.length <= maximo) return nomes.length === 1 ? nomes[0] : `${nomes.slice(0, -1).join(", ")} e ${nomes[nomes.length - 1]}`;
  const resto = nomes.length - maximo;
  return `${nomes.slice(0, maximo).join(", ")} e mais ${resto}`;
}

/** Sem acento e em minúsculas, para buscar "medicoes" e achar "Medições". */
export function normalizarBusca(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/** Busca do menu: telas cujo nome (ou o nome do grupo) contém todas as palavras digitadas. */
export function buscarNoMenu(grupos: GrupoNavegacao[], termo: string): GrupoNavegacao[] {
  const palavras = normalizarBusca(termo).split(/\s+/).filter(Boolean);
  if (palavras.length === 0) return grupos;
  return grupos
    .map(g => ({
      ...g,
      items: g.items.filter(i => {
        const alvo = `${normalizarBusca(i.label)} ${normalizarBusca(g.title)} ${normalizarBusca(g.nicho?.nome ?? "")} ${normalizarBusca(g.busca ?? "")} ${normalizarBusca(i.busca ?? "")}`;
        return palavras.every(p => alvo.includes(p));
      }),
    }))
    .filter(g => g.items.length > 0);
}
