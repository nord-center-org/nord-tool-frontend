import { LUGIA_BASE } from "../config/api";
import { apiFetch, ApiError, getAuthToken } from "./apiClient";
import { criarLeitorSse, urlLugia, type InfoLugia, type MensagemTela, type ProvedorIa } from "../utils/lugia";
import type { ConversaComPessoa, PessoaLugia } from "../utils/lugiaPessoa";
import type { AssistenteLugia } from "../utils/lugiaAssistente";

export interface ConversaResumo extends ConversaComPessoa {
  id: number;
  titulo: string;
  atualizadaEm: string;
  /** SPEC-10 E03: já teve dado sensível (anexo ou cadernos). */
  dadoSensivel?: boolean | null;
}

export interface AnexoEnvio {
  nome: string;
  mime: string;
  base64: string;
}

export interface CallbacksChat {
  onConversa?: (id: number) => void;
  onTexto: (delta: string) => void;
  /** Passo do agente (ferramenta usada), no modo Executar. */
  onFerramenta?: (descricao: string) => void;
  /** IA que está respondendo (no modo Automático muda quando uma delas atinge o limite). */
  onProvedor?: (id: ProvedorIa, modelo: string) => void;
  onFim?: (motivo: string) => void;
  onErro: (mensagem: string) => void;
}

const url = (caminho: string) => urlLugia(LUGIA_BASE, caminho, typeof window === "undefined" ? "" : window.location.origin);

/** A Lugia fica no backend; só não aparece se não houver URL da API. */
export const lugiaDisponivel = () => LUGIA_BASE !== "";

/** Lê um arquivo como base64 puro (sem o prefixo data:). */
export function lerArquivoBase64(arquivo: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(String(leitor.result).replace(/^data:[^;]+;base64,/, ""));
    leitor.onerror = () => reject(leitor.error ?? new Error("Não foi possível ler o arquivo."));
    leitor.readAsDataURL(arquivo);
  });
}

export const lugiaService = {
  modelos: () => apiFetch<InfoLugia>(url("/modelos")),
  conversas: async () => (await apiFetch<ConversaResumo[]>(url("/conversas"))) ?? [],
  mensagens: async (id: number) => (await apiFetch<MensagemTela[]>(url(`/conversas/${id}`))) ?? [],
  renomear: (id: number, titulo: string) =>
    apiFetch<void>(url(`/conversas/${id}`), { method: "PATCH", body: JSON.stringify({ titulo }) }),
  excluir: (id: number) => apiFetch<void>(url(`/conversas/${id}`), { method: "DELETE" }),
  /** Lugia v5: com quem dá para conversar (usuários ativos e aprovados, menos quem pede). */
  pessoas: async () => (await apiFetch<PessoaLugia[]>(url("/pessoas"))) ?? [],
  /** Lugia v6: assistentes humanos (ex.: Rodolfo) para o seletor "Falar com". */
  assistentes: async () => (await apiFetch<AssistenteLugia[]>(url("/assistentes"))) ?? [],
  /** Lugia v6 (ADMIN): liga a ficha do assistente ao login que responde por ele (null desliga). */
  ligarAssistente: (codigo: string, idUsuario: number | null) =>
    apiFetch<AssistenteLugia>(url(`/assistentes/${encodeURIComponent(codigo)}`), { method: "PUT", body: JSON.stringify({ idUsuario }) }),

  /** Lugia v8: canal de avisos em tempo real (mensagem nova no chat com pessoa). Fetch para levar o token. */
  async abrirEventos(sinal: AbortSignal): Promise<ReadableStreamDefaultReader<string>> {
    const token = getAuthToken();
    const resposta = await fetch(url("/eventos"), {
      headers: { Accept: "text/event-stream", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      cache: "no-store",
      signal: sinal,
    });
    if (!resposta.ok || !resposta.body) throw new ApiError(`Erro HTTP ${resposta.status}`, resposta.status);
    return resposta.body.pipeThrough(new TextDecoderStream()).getReader();
  },

  /** Envia a mensagem e lê a resposta em tempo real (SSE sobre POST, por isso fetch e não EventSource). */
  async conversar(
    pedido: {
      idConversa?: number; modelo?: string; modo?: "chat" | "agente"; texto: string; anexos: AnexoEnvio[];
      /** Lugia v5: começa uma conversa com esta pessoa (sem IA). */
      idPessoa?: number;
      /** Lugia v6: começa uma conversa com este assistente humano (ex.: "rodolfo"). */
      assistente?: string;
      /** Bloco de notas v4: "cadernos" leva o Bloco de notas da pessoa junto, com o item aberto na tela. */
      contexto?: "cadernos"; tipoAberto?: "CADERNO" | "PLANILHA" | "DOCUMENTO"; idAberto?: number;
    },
    callbacks: CallbacksChat,
    sinal?: AbortSignal,
  ): Promise<void> {
    const token = getAuthToken();
    const resposta = await fetch(url("/chat"), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "text/event-stream", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(pedido),
      signal: sinal,
    });
    if (!resposta.ok || !resposta.body) {
      const corpo = (await resposta.json().catch(() => null)) as { txMensagem?: string } | null;
      throw new ApiError(corpo?.txMensagem ?? `Erro HTTP ${resposta.status}`, resposta.status);
    }
    const leitor = resposta.body.pipeThrough(new TextDecoderStream()).getReader();
    const lerSse = criarLeitorSse();
    for (;;) {
      const { value, done } = await leitor.read();
      if (done) break;
      for (const { evento, dados } of lerSse(value)) {
        const json = JSON.parse(dados) as Record<string, unknown>;
        if (evento === "conversa") callbacks.onConversa?.(Number(json.id));
        else if (evento === "texto") callbacks.onTexto(String(json.delta ?? ""));
        else if (evento === "ferramenta") callbacks.onFerramenta?.(String(json.descricao ?? ""));
        else if (evento === "provedor") callbacks.onProvedor?.(String(json.id ?? "") as ProvedorIa, String(json.modelo ?? ""));
        else if (evento === "fim") callbacks.onFim?.(String(json.motivo ?? ""));
        else if (evento === "erro") callbacks.onErro(String(json.mensagem ?? "Falha ao responder."));
      }
    }
  },
};
