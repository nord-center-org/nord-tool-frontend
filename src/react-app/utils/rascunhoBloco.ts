/**
 * Compartilhamento v2: rascunho local do texto do Bloco de notas. Enquanto o texto não chega ao servidor (salvamento
 * pendente, recusado ou em conflito), ele fica guardado neste aparelho. Ao abrir de novo, se o rascunho for diferente
 * do que está salvo, a tela oferece recuperá-lo: nada é descartado sem a pessoa decidir.
 */

export interface RascunhoBloco {
  conteudo: string;
  /** A versão do servidor sobre a qual o rascunho foi escrito. */
  nrVersao: number;
  /** Quando foi guardado (ms). */
  em: number;
}

/** Só o que o rascunho usa do localStorage (trocável nos testes). */
export interface Armazem {
  getItem(chave: string): string | null;
  setItem(chave: string, valor: string): void;
  removeItem(chave: string): void;
}

const PREFIXO = "nordtool-rascunho-";

function armazemPadrao(): Armazem | null {
  try { return typeof localStorage === "undefined" ? null : localStorage; } catch { return null; }
}

/** Guarda o rascunho; devolve false se o aparelho não deixou (sem espaço ou sem armazenamento). */
export function guardarRascunho(chave: string, conteudo: string, nrVersao: number, armazem: Armazem | null = armazemPadrao(), agora = Date.now()): boolean {
  if (!armazem) return false;
  try {
    armazem.setItem(PREFIXO + chave, JSON.stringify({ conteudo, nrVersao, em: agora } satisfies RascunhoBloco));
    return true;
  } catch {
    return false;
  }
}

export function lerRascunho(chave: string, armazem: Armazem | null = armazemPadrao()): RascunhoBloco | null {
  if (!armazem) return null;
  try {
    const bruto = armazem.getItem(PREFIXO + chave);
    if (!bruto) return null;
    const r = JSON.parse(bruto) as Partial<RascunhoBloco>;
    if (typeof r.conteudo !== "string" || typeof r.em !== "number") return null;
    return { conteudo: r.conteudo, nrVersao: Number(r.nrVersao) || 0, em: r.em };
  } catch {
    return null;
  }
}

export function apagarRascunho(chave: string, armazem: Armazem | null = armazemPadrao()): void {
  try { armazem?.removeItem(PREFIXO + chave); } catch { /* sem armazenamento */ }
}

/** Texto sem tags e sem espaços repetidos, para comparar o que a pessoa vê. */
export function textoSimples(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

/** O rascunho só vale a pena oferecer se for diferente do que está salvo. */
export function rascunhoParaRecuperar(rascunho: RascunhoBloco | null, salvo: string): RascunhoBloco | null {
  if (!rascunho || !rascunho.conteudo.trim()) return null;
  if (rascunho.conteudo === salvo || textoSimples(rascunho.conteudo) === textoSimples(salvo)) return null;
  return rascunho;
}
