/**
 * Colar limpo e atalhos de texto (SPEC-40 E037, parte 1): as contas ficam aqui, puras e testadas. Limpar o texto
 * colado (espaços, quebras, aspas e maiúsculas) e os atalhos guardados só neste aparelho.
 * A tela fica em pages/FerramentaColarLimpo.tsx.
 */
export type Quebras = "manter" | "paragrafos" | "uma-linha";
export type Caixa = "manter" | "minusculas" | "maiusculas" | "frase";
export interface Opcoes { espacos: boolean; quebras: Quebras; aspas: boolean; caixa: Caixa }
export const PADRAO: Opcoes = { espacos: true, quebras: "manter", aspas: false, caixa: "manter" };

export interface Atalho { atalho: string; texto: string }
export const CHAVE = "nordtool:colar-limpo:atalhos";
export const LIMITE_ATALHOS = 100;
export const LIMITE_TEXTO = 2000;

/** Tira a sujeira que vem de PDF, e-mail e site: espaço duro, tabulação, caracteres invisíveis e quebras do Windows. */
function normalizar(t: string): string {
  return t.replace(/\r\n?/g, "\n").replace(/[\u00a0\u2007\u202f]/g, " ").replace(/[\u200b-\u200d\u2060\ufeff\u00ad]/g, "").replace(/\t/g, " ");
}

function caixaDe(t: string, caixa: Caixa): string {
  if (caixa === "minusculas") return t.toLocaleLowerCase("pt-BR");
  if (caixa === "maiusculas") return t.toLocaleUpperCase("pt-BR");
  if (caixa === "frase") return t.toLocaleLowerCase("pt-BR").replace(/(^|[.!?]\s+|\n\s*)(\p{L})/gu, (_, a: string, b: string) => a + b.toLocaleUpperCase("pt-BR"));
  return t;
}

export function limpar(texto: string, o: Opcoes = PADRAO): string {
  let t = normalizar(texto);
  if (o.espacos) t = t.split("\n").map(l => l.replace(/ {2,}/g, " ").trim()).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  if (o.quebras === "paragrafos") {
    // Linha que termina sem ponto e continua na de baixo é a mesma frase cortada (PDF): junta. Linha vazia separa parágrafos.
    t = t.split(/\n\s*\n/).map(p => p.replace(/-\n(?=\p{Ll})/gu, "").replace(/\n/g, " ").replace(/ {2,}/g, " ").trim()).filter(Boolean).join("\n\n");
  } else if (o.quebras === "uma-linha") t = t.replace(/\s*\n\s*/g, " ").replace(/ {2,}/g, " ").trim();
  if (o.aspas) t = t.replace(/[\u201c\u201d\u201e\u00ab\u00bb]/g, '"').replace(/[\u2018\u2019\u201a]/g, "'").replace(/[\u2013\u2014]/g, "-").replace(/\u2026/g, "...");
  return caixaDe(t, o.caixa);
}

/** Atalho válido: começa com ";" ou "/", de 2 a 20 letras, números, "-" ou "_", sem espaço. */
export function atalhoValido(a: string): boolean {
  return /^[;/][\p{L}\p{N}_-]{1,19}$/u.test(a);
}

/** Troca cada atalho escrito no texto pelo texto dele (o mais comprido primeiro, para ";end2" não virar ";end" + "2"). */
export function expandir(texto: string, atalhos: Atalho[]): string {
  const lista = [...atalhos].filter(a => atalhoValido(a.atalho)).sort((a, b) => b.atalho.length - a.atalho.length);
  if (!lista.length) return texto;
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
  const mapa = new Map(lista.map(a => [a.atalho.toLocaleLowerCase("pt-BR"), a.texto]));
  const re = new RegExp(`(^|[^\\p{L}\\p{N}_-])(${lista.map(a => esc(a.atalho)).join("|")})(?![\\p{L}\\p{N}_-])`, "giu");
  return texto.replace(re, (_, antes: string, a: string) => antes + (mapa.get(a.toLocaleLowerCase("pt-BR")) ?? a));
}

/** Guarda ou troca um atalho; devolve a lista nova ou o motivo de recusa. */
export function salvarAtalho(lista: Atalho[], novo: Atalho): Atalho[] | string {
  const atalho = novo.atalho.trim(), texto = novo.texto.slice(0, LIMITE_TEXTO);
  if (!atalhoValido(atalho)) return "O atalho começa com ; ou / e tem de 2 a 20 letras ou números, sem espaço.";
  if (!texto.trim()) return "Escreva o texto que o atalho vira.";
  const resto = lista.filter(a => a.atalho.toLocaleLowerCase("pt-BR") !== atalho.toLocaleLowerCase("pt-BR"));
  if (resto.length >= LIMITE_ATALHOS) return `Cabem até ${LIMITE_ATALHOS} atalhos.`;
  return [...resto, { atalho, texto }].sort((a, b) => a.atalho.localeCompare(b.atalho, "pt-BR"));
}

export function lerAtalhos(armazenamento: Pick<Storage, "getItem">): Atalho[] {
  try {
    const v: unknown = JSON.parse(armazenamento.getItem(CHAVE) ?? "[]");
    if (!Array.isArray(v)) return [];
    return v.filter((a): a is Atalho => !!a && typeof a.atalho === "string" && typeof a.texto === "string" && atalhoValido(a.atalho))
      .map(a => ({ atalho: a.atalho, texto: a.texto.slice(0, LIMITE_TEXTO) })).slice(0, LIMITE_ATALHOS);
  } catch { return []; }
}

export function guardarAtalhos(armazenamento: Pick<Storage, "setItem">, lista: Atalho[]): void {
  try { armazenamento.setItem(CHAVE, JSON.stringify(lista.slice(0, LIMITE_ATALHOS))); } catch { /* sem espaço: segue na tela */ }
}
