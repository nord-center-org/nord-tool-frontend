import { criarLeitorSse } from "./lugia.ts";

/**
 * Lugia v8: canal em tempo real do chat com pessoa. O backend avisa (SSE em GET /lugia/eventos) quando chega
 * mensagem numa conversa; a tela só recarrega a lista e a conversa aberta. O aviso não traz o texto: o conteúdo vem
 * pela API de sempre, com as mesmas permissões.
 */

export interface AvisoMensagem {
  idConversa: number;
  idAutor: number | null;
}

/** Abre o canal e devolve um leitor de texto; lança erro com `status` quando o servidor recusa. */
export type AbrirCanal = (sinal: AbortSignal) => Promise<ReadableStreamDefaultReader<string>>;

export interface OpcoesTempoReal {
  abrir: AbrirCanal;
  aoMensagem: (aviso: AvisoMensagem) => void;
  /** Canal aberto (true) ou caído, reconectando (false). */
  aoMudarEstado?: (conectado: boolean) => void;
  /** Espera entre tentativas; trocável nos testes. */
  dormir?: (ms: number, sinal: AbortSignal) => Promise<void>;
}

/** Status que não adianta repetir: sem login ou sem acesso à Lugia. */
const STATUS_DEFINITIVOS = new Set([401, 403]);
export const ESPERA_MAXIMA_MS = 30_000;

/** Espera antes da tentativa `n` (0, 1, 2…): 1 s, 2 s, 4 s… até 30 s. */
export function esperaReconexao(tentativa: number): number {
  return Math.min(ESPERA_MAXIMA_MS, 1000 * 2 ** Math.max(0, Math.min(tentativa, 10)));
}

/** Lê o aviso do evento `mensagem`; null quando os dados não servem. */
export function lerAvisoMensagem(dados: string): AvisoMensagem | null {
  try {
    const json = JSON.parse(dados) as Record<string, unknown>;
    const idConversa = Number(json.idConversa);
    if (!Number.isInteger(idConversa) || idConversa <= 0) return null;
    const idAutor = json.idAutor == null ? null : Number(json.idAutor);
    return { idConversa, idAutor: Number.isFinite(idAutor) ? idAutor : null };
  } catch {
    return null;
  }
}

/** Id da conversa pedida na URL (`?conversa=40`, vindo da notificação), ou null. */
export function conversaDaUrl(busca: string): number | null {
  const valor = new URLSearchParams(busca).get("conversa");
  if (!valor || !/^\d+$/.test(valor)) return null;
  const id = Number(valor);
  return id > 0 ? id : null;
}

const dormirPadrao = (ms: number, sinal: AbortSignal) =>
  new Promise<void>(resolve => {
    const t = setTimeout(resolve, ms);
    sinal.addEventListener("abort", () => { clearTimeout(t); resolve(); }, { once: true });
  });

/**
 * Mantém o canal aberto: reconecta sozinho com espera crescente quando cai e para de vez em 401/403.
 * Devolve a função que fecha o canal (ao sair da tela).
 */
export function conectarTempoReal(opcoes: OpcoesTempoReal): () => void {
  const controle = new AbortController();
  const dormir = opcoes.dormir ?? dormirPadrao;
  const sinal = controle.signal;

  (async () => {
    let tentativa = 0;
    while (!sinal.aborted) {
      try {
        const leitor = await opcoes.abrir(sinal);
        const lerSse = criarLeitorSse();
        let avisouConexao = false;
        for (;;) {
          const { value, done } = await leitor.read();
          if (done || sinal.aborted) break;
          for (const { evento, dados } of lerSse(value)) {
            if (evento === "pronto" && !avisouConexao) {
              avisouConexao = true;
              tentativa = 0;
              opcoes.aoMudarEstado?.(true);
            } else if (evento === "mensagem") {
              const aviso = lerAvisoMensagem(dados);
              if (aviso) opcoes.aoMensagem(aviso);
            }
          }
        }
      } catch (e) {
        if (sinal.aborted) return;
        const status = (e as { status?: number } | null)?.status;
        if (status != null && STATUS_DEFINITIVOS.has(status)) {
          opcoes.aoMudarEstado?.(false);
          return;
        }
      }
      if (sinal.aborted) return;
      opcoes.aoMudarEstado?.(false);
      await dormir(esperaReconexao(tentativa), sinal);
      tentativa += 1;
    }
  })();

  return () => controle.abort();
}
