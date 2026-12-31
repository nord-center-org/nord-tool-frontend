/**
 * Preferências da paleta de comandos (SPEC-40 E018): ranking por uso, favoritos e tema. Ficam neste aparelho, no
 * armazenamento local, e valem igual no Web, no Apk e no Exe.
 */
import type { ResultadoPaleta } from "./paleta.ts";

export type CorPaleta = "azul" | "verde" | "roxo" | "laranja";
export type DensidadePaleta = "normal" | "compacta";

/** Um resultado que pode ser favorito e contar uso: tela, programa ou arquivo (conta e conversão não). */
export type ItemGuardavel = Extract<ResultadoPaleta, { tipo: "tela" | "programa" | "arquivo" }>;

/** n é a pontuação já descontada até `ultimo` (cada uso vale 1 no dia em que acontece). */
export interface Uso { n: number; ultimo: number }

export interface PreferenciasPaleta {
  usos: Record<string, Uso>;
  favoritos: ItemGuardavel[];
  cor: CorPaleta;
  densidade: DensidadePaleta;
}

export const CHAVE_PALETA = "@NordTool:paleta";
export const MAX_USOS = 200;
export const MAX_FAVORITOS = 20;
const DIA = 24 * 60 * 60 * 1000;
export const CORES: CorPaleta[] = ["azul", "verde", "roxo", "laranja"];
export const PADRAO: PreferenciasPaleta = { usos: {}, favoritos: [], cor: "azul", densidade: "normal" };

export const guardavel = (r: ResultadoPaleta): r is ItemGuardavel => r.tipo === "tela" || r.tipo === "programa" || r.tipo === "arquivo";

/** A chave de um resultado: o tipo e o que ele abre (caminho da tela, do atalho ou do arquivo). */
export function chaveDoItem(r: ItemGuardavel): string {
  return `${r.tipo}:${r.tipo === "tela" ? r.path : r.caminho}`;
}

function itemValido(v: unknown): v is ItemGuardavel {
  const x = v as Record<string, unknown> | null;
  if (!x || typeof x !== "object" || typeof x.titulo !== "string") return false;
  if (x.tipo === "tela") return typeof x.path === "string" && x.path.startsWith("/") && typeof x.grupo === "string";
  if (x.tipo === "programa") return typeof x.caminho === "string";
  if (x.tipo === "arquivo") return typeof x.caminho === "string" && typeof x.pasta === "string";
  return false;
}

export function lerPreferencias(storage: Pick<Storage, "getItem"> | undefined): PreferenciasPaleta {
  try {
    const bruto = storage?.getItem(CHAVE_PALETA);
    if (!bruto) return PADRAO;
    const v = JSON.parse(bruto) as Partial<PreferenciasPaleta>;
    const usos: Record<string, Uso> = {};
    for (const [k, u] of Object.entries(v.usos ?? {})) {
      if (typeof k === "string" && u && Number.isFinite(u.n) && u.n > 0 && Number.isFinite(u.ultimo)) usos[k] = { n: u.n, ultimo: u.ultimo };
    }
    const favoritos = Array.isArray(v.favoritos) ? v.favoritos.filter(itemValido).slice(0, MAX_FAVORITOS) : [];
    return {
      usos,
      favoritos,
      cor: CORES.includes(v.cor as CorPaleta) ? (v.cor as CorPaleta) : PADRAO.cor,
      densidade: v.densidade === "compacta" ? "compacta" : "normal",
    };
  } catch {
    return PADRAO;
  }
}

export function salvarPreferencias(storage: Pick<Storage, "setItem"> | undefined, p: PreferenciasPaleta): void {
  try {
    storage?.setItem(CHAVE_PALETA, JSON.stringify(p));
  } catch {
    // Armazenamento cheio ou bloqueado: a paleta segue sem lembrar.
  }
}

/**
 * Conta um uso: a pontuação antiga é descontada até agora e só então ganha 1, para um uso novo não devolver o peso
 * cheio de usos de meses atrás. Guarda os 200 mais recentes para a lista não crescer sem fim.
 */
export function registrarUso(p: PreferenciasPaleta, r: ResultadoPaleta, agora: number): PreferenciasPaleta {
  if (!guardavel(r)) return p;
  const chave = chaveDoItem(r);
  const usos = { ...p.usos, [chave]: { n: pesoDoUso(p.usos[chave], agora) + 1, ultimo: agora } };
  const chaves = Object.keys(usos);
  if (chaves.length > MAX_USOS) {
    chaves.sort((a, b) => usos[a].ultimo - usos[b].ultimo).slice(0, chaves.length - MAX_USOS).forEach(k => delete usos[k]);
  }
  return { ...p, usos };
}

export const eFavorito = (p: PreferenciasPaleta, r: ResultadoPaleta) => guardavel(r) && p.favoritos.some(f => chaveDoItem(f) === chaveDoItem(r));

/** Liga ou desliga o favorito; os mais novos ficam primeiro, até 20. */
export function alternarFavorito(p: PreferenciasPaleta, r: ResultadoPaleta): PreferenciasPaleta {
  if (!guardavel(r)) return p;
  const chave = chaveDoItem(r);
  const favoritos = eFavorito(p, r) ? p.favoritos.filter(f => chaveDoItem(f) !== chave) : [r, ...p.favoritos].slice(0, MAX_FAVORITOS);
  return { ...p, favoritos };
}

/** Peso do uso agora: a pontuação perde metade a cada 14 dias, para o que se usa agora subir. */
export function pesoDoUso(u: Uso | undefined, agora: number): number {
  if (!u) return 0;
  const dias = Math.max(0, (agora - u.ultimo) / DIA);
  return u.n * 0.5 ** (dias / 14);
}

/** Prioridade de um resultado: favorito antes de tudo, depois o peso do uso; conta e conversão valem 0. */
export function prioridadeDoItem(p: PreferenciasPaleta, r: ResultadoPaleta, agora: number): number {
  return guardavel(r) ? (eFavorito(p, r) ? 1e6 : 0) + pesoDoUso(p.usos[chaveDoItem(r)], agora) : 0;
}

/**
 * Reordena o que a paleta achou: conta e conversão continuam no topo; depois vêm os favoritos e o mais usado,
 * e o resto mantém a ordem da busca. Com a busca vazia, os favoritos entram antes das telas.
 */
export function ordenarResultados(
  resultados: ResultadoPaleta[], p: PreferenciasPaleta, termo: string, agora: number, telasPermitidas: ReadonlySet<string>,
): ResultadoPaleta[] {
  const fixos = resultados.filter(r => !guardavel(r));
  let itens = resultados.filter(guardavel);
  if (!termo.trim() && p.favoritos.length > 0) {
    const ja = new Set(itens.map(chaveDoItem));
    // Tela favorita só volta se a conta aberta ainda pode abrir a tela (a preferência é do aparelho, não da conta).
    const validos = p.favoritos.filter(f => !ja.has(chaveDoItem(f)) && (f.tipo !== "tela" || telasPermitidas.has(f.path)));
    itens = [...validos, ...itens];
  }
  const ordenados = itens.map((r, i) => ({ r, i, n: prioridadeDoItem(p, r, agora) })).sort((a, b) => b.n - a.n || a.i - b.i).map(x => x.r);
  return [...fixos, ...ordenados];
}

/** Classes da cor escolhida para a linha ativa e os destaques da paleta. */
export const CLASSES_COR: Record<CorPaleta, { ativo: string; ponto: string }> = {
  azul: { ativo: "bg-blue-50 text-blue-800", ponto: "bg-blue-500" },
  verde: { ativo: "bg-emerald-50 text-emerald-800", ponto: "bg-emerald-500" },
  roxo: { ativo: "bg-violet-50 text-violet-800", ponto: "bg-violet-500" },
  laranja: { ativo: "bg-orange-50 text-orange-800", ponto: "bg-orange-500" },
};
