/** Dock própria, parte 1 (SPEC-40 E045): os programas fixados na dock, guardados só neste aparelho e por conta. */
import type { ProgramaDoWindows } from "./paleta.ts";

export const MAX_FIXADOS = 8;
export const chaveDock = (conta: number) => `nordtool:dock:${conta}`;

export function lerFixados(armazenamento: Pick<Storage, "getItem">, conta: number): ProgramaDoWindows[] {
  try {
    const v: unknown = JSON.parse(armazenamento.getItem(chaveDock(conta)) ?? "[]");
    if (!Array.isArray(v)) return [];
    const vistos = new Set<string>();
    return v.filter((p): p is ProgramaDoWindows => !!p && typeof p.nome === "string" && typeof p.caminho === "string" && /\.lnk$/i.test(p.caminho))
      .filter(p => !vistos.has(p.caminho.toLowerCase()) && !!vistos.add(p.caminho.toLowerCase()))
      .map(p => ({ nome: p.nome.slice(0, 80), caminho: p.caminho })).slice(0, MAX_FIXADOS);
  } catch { return []; }
}

export function guardarFixados(armazenamento: Pick<Storage, "setItem">, conta: number, lista: ProgramaDoWindows[]): void {
  try { armazenamento.setItem(chaveDock(conta), JSON.stringify(lista.slice(0, MAX_FIXADOS))); } catch { /* sem espaço: segue na tela */ }
}

/** Fixa ou solta um programa; devolve a lista nova ou o motivo de recusa. */
export function alternarFixado(lista: ProgramaDoWindows[], p: ProgramaDoWindows): ProgramaDoWindows[] | string {
  const igual = (x: ProgramaDoWindows) => x.caminho.toLowerCase() === p.caminho.toLowerCase();
  if (lista.some(igual)) return lista.filter(x => !igual(x));
  if (lista.length >= MAX_FIXADOS) return `Cabem até ${MAX_FIXADOS} programas na dock.`;
  return [...lista, { nome: p.nome, caminho: p.caminho }];
}

/** Troca um programa de lugar na dock (para a esquerda com -1, para a direita com +1). */
export function mover(lista: ProgramaDoWindows[], i: number, passo: -1 | 1): ProgramaDoWindows[] {
  const j = i + passo;
  if (i < 0 || j < 0 || i >= lista.length || j >= lista.length) return lista;
  const nova = [...lista];
  [nova[i], nova[j]] = [nova[j], nova[i]];
  return nova;
}

/** As letras do ícone: a primeira de cada uma das duas primeiras palavras. */
export function sigla(nome: string): string {
  const palavras = nome.replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter(Boolean);
  return (palavras.length > 1 ? palavras[0][0] + palavras[1][0] : (palavras[0] ?? "?").slice(0, 2)).toLocaleUpperCase("pt-BR");
}
