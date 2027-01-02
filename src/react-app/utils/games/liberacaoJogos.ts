/**
 * Etapa 313 do NordGames, release seguro: liberar um jogo por lote e voltar de versão sem perder save.
 *
 * - Cada jogo tem uma chave de liberação: desligado, para um lote (percentual estável por conta) ou para todos.
 * - No develop tudo fica ligado, para o smoke real; em produção vale a chave.
 * - Um save gravado por uma versão mais nova do formato não é lido nem apagado por uma versão mais velha:
 *   fica guardado intacto até o app voltar a entender aquele formato. Assim o rollback preserva o progresso.
 * - O Wilddraw tem o próprio controle de versão e recibos de save; ele não usa este módulo.
 */

export type Ambiente = "develop" | "producao";

export interface ChaveJogo {
  /** Desligado tira o jogo da Central quando a configuração é aplicada. */
  ligado: boolean;
  /** Percentual de contas que veem o jogo, de 0 a 100. */
  lote: number;
}

export type ChavesJogos = Readonly<Record<string, ChaveJogo>>;

/** Hash FNV-1a de 32 bits: o mesmo texto cai sempre no mesmo número, em qualquer aparelho. */
export function hashEstavel(texto: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** Posição da conta no lote daquele jogo, de 0 a 99. O jogo entra na conta para cada lote sortear contas diferentes. */
export function posicaoNoLote(conta: string, jogo: string): number {
  return hashEstavel(`${jogo}:${conta}`) % 100;
}

/**
 * Decide se a Central mostra o jogo. É só a vitrine: não é autorização no servidor.
 * `semChave` diz o que fazer com jogo sem chave: "liberar" para o catálogo que já estava publicado e "bloquear"
 * para jogo novo, que só aparece com chave explícita.
 */
export function jogoLiberado(chaves: ChavesJogos, jogo: string, conta: string, ambiente: Ambiente, semChave: "liberar" | "bloquear" = "liberar"): boolean {
  if (ambiente === "develop") return true;
  const chave = chaves[jogo];
  if (!chave) return semChave === "liberar";
  if (!chave.ligado) return false;
  const lote = Math.max(0, Math.min(100, Math.floor(chave.lote)));
  return posicaoNoLote(conta, jogo) < lote;
}

/** Configuração pública de build; nunca uma permissão de backend nem um segredo.
 * Ambiente ausente mantém o catálogo existente. Valide antes de gerar o build.
 */
export function lerLiberacaoJogos(ambiente: string | undefined, json: string | undefined, ids: readonly string[]) {
  if (ambiente !== undefined && ambiente !== "" && ambiente !== "develop" && ambiente !== "producao") {
    throw new Error("VITE_NORDGAMES_AMBIENTE inválido.");
  }
  const chaves: Record<string, ChaveJogo> = Object.create(null);
  if (json?.trim()) {
    let valor: unknown;
    try { valor = JSON.parse(json); } catch { throw new Error("VITE_NORDGAMES_LIBERACAO inválida."); }
    if (!valor || typeof valor !== "object" || Array.isArray(valor)) throw new Error("VITE_NORDGAMES_LIBERACAO deve ser um objeto.");
    for (const [id, item] of Object.entries(valor)) {
      if (!ids.includes(id) || !item || typeof item !== "object" || Array.isArray(item)
          || typeof item.ligado !== "boolean" || !Number.isInteger(item.lote) || item.lote < 0 || item.lote > 100
          || Object.keys(item).some(k => k !== "ligado" && k !== "lote")) {
        throw new Error("VITE_NORDGAMES_LIBERACAO contém uma entrada inválida.");
      }
      chaves[id] = { ligado: item.ligado, lote: item.lote };
    }
  }
  return { ambiente: (ambiente === "producao" ? "producao" : "develop") as Ambiente, chaves: chaves as ChavesJogos };
}

/** Sem conta ainda não há posição no lote: só libera um jogo sem chave ou para todos. */
export function jogoNaLiberacao(config: ReturnType<typeof lerLiberacaoJogos>, id: string, conta: string): boolean {
  const chave = config.chaves[id];
  if (config.ambiente === "producao" && chave && !conta && chave.lote < 100) return false;
  return jogoLiberado(config.chaves, id, conta, config.ambiente);
}

export type DecisaoSave = "carregar" | "guardar-intacto" | "separar";

export interface CabecalhoSave {
  /** Versão do formato do save, um inteiro que só sobe. */
  formato: number;
}

/**
 * O que fazer com um save encontrado no aparelho.
 * - formato até o atual e a partir do mínimo: carregar (o jogo migra se precisar);
 * - formato mais novo que o app: guardar intacto, sem ler e sem sobrescrever (rollback);
 * - formato abaixo do mínimo ou cabeçalho estragado: separar, guardando uma cópia à parte para recuperação ou
 *   migração, e começar um save novo. Nunca apagar sozinho.
 * Isto decide só pelo cabeçalho. Quem usa precisa ler e gravar na mesma operação com comparação de versão,
 * para não sobrescrever um save que outra aba ou aparelho gravou depois da leitura.
 */
export function decidirSave(cabecalho: unknown, formatoAtual: number, formatoMinimo = 1): DecisaoSave {
  const f = (cabecalho as Partial<CabecalhoSave> | null)?.formato;
  if (typeof f !== "number" || !Number.isInteger(f) || f < 1) return "separar";
  if (f > formatoAtual) return "guardar-intacto";
  if (f < formatoMinimo) return "separar";
  return "carregar";
}

/** Gravar só quando o save do aparelho não for de um formato mais novo: a versão velha nunca apaga o progresso da nova. */
export function podeGravarSave(cabecalhoExistente: unknown, formatoAtual: number): boolean {
  return decidirSave(cabecalhoExistente, formatoAtual) !== "guardar-intacto";
}
