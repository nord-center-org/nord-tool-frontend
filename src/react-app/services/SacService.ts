import { apiBlob, apiFetch } from "./apiClient";
import type { StatusChamado, TipoChamado } from "../utils/sac";

/** v6: uma mensagem da conversa do chamado. `id` nulo: a resposta de antes da conversa, mostrada como a primeira. */
export interface MensagemChamado {
  id: number | null;
  idChamado: number;
  idUsuario: number | null;
  nmUsuario: string | null;
  txMensagem: string;
  dhEnvio: string | null;
}

export interface Chamado {
  id: number;
  idUsuario: number;
  nmUsuario: string;
  nmTitulo: string;
  txDescricao: string;
  txTela: string | null;
  /** v6: erro, melhoria ou dúvida (os antigos são melhoria). */
  cdTipo?: TipoChamado | null;
  cdStatus: StatusChamado;
  txResposta: string | null;
  nmUsuarioResposta: string | null;
  dhCriacao: string;
  dhAtualizacao: string;
  imagens: number[];
  /** v6: a conversa, da mais antiga para a mais nova. */
  mensagens?: MensagemChamado[];
  /** Resposta ou status novo que quem abriu ainda não viu. */
  inNovidade?: boolean;
  /** Quem respondeu (e o avatar dele, nas novidades). */
  idUsuarioResposta?: number | null;
  nmCargoResposta?: string | null;
  dsConfigResposta?: string | null;
}

export interface NovidadesSac {
  chamados: Chamado[];
  /** Só para o ADMIN do SAC: chamados de todo mundo ainda abertos. */
  abertos: number | null;
}

const BASE = "/sac";

export const sacService = {
  /**
   * Meus chamados; com `todos`, os de todo mundo (ADMIN do SAC). v6: a esteira vem inteira e, dos concluídos, os 300
   * mais recentes.
   */
  listar: async (todos = false) => (await apiFetch<Chamado[]>(`${BASE}/chamados${todos ? "?todos=true" : ""}`)) ?? [],
  /** v6: concluídos anteriores ao chamado `antesDe` (300 por vez). */
  concluidos: async (todos: boolean, antesDe: number) =>
    (await apiFetch<Chamado[]>(`${BASE}/chamados/concluidos?todos=${todos}&antesDe=${antesDe}`)) ?? [],
  abrir: (dados: { nmTitulo: string; txDescricao: string; txTela: string | null; cdTipo?: TipoChamado }, imagens: { blob: Blob; nome: string }[]) => {
    const corpo = new FormData();
    corpo.append("nmTitulo", dados.nmTitulo);
    corpo.append("txDescricao", dados.txDescricao);
    if (dados.txTela) corpo.append("txTela", dados.txTela);
    if (dados.cdTipo) corpo.append("cdTipo", dados.cdTipo);
    for (const i of imagens) corpo.append("imagens", i.blob, i.nome);
    return apiFetch<Chamado>(`${BASE}/chamados`, { method: "POST", body: corpo });
  },
  responder: (id: number, cdStatus: StatusChamado, txResposta: string | null) =>
    apiFetch<Chamado>(`${BASE}/chamados/${id}/resposta`, { method: "PUT", body: JSON.stringify({ cdStatus, txResposta }) }),
  /** v6: mensagem nova na conversa (quem abriu ou ADMIN do SAC). */
  enviarMensagem: (id: number, txMensagem: string) =>
    apiFetch<Chamado>(`${BASE}/chamados/${id}/mensagens`, { method: "POST", body: JSON.stringify({ txMensagem }) }),
  /** v6: quem abriu diz que o chamado resolvido não resolveu; ele volta para a esteira. */
  reabrir: (id: number, txMotivo: string) =>
    apiFetch<Chamado>(`${BASE}/chamados/${id}/reabrir`, { method: "PUT", body: JSON.stringify({ txMotivo }) }),
  excluir: (id: number) => apiFetch<void>(`${BASE}/chamados/${id}`, { method: "DELETE" }),
  imagem: (id: number) => apiBlob(`${BASE}/imagens/${id}`),
  novidades: async () => (await apiFetch<NovidadesSac>(`${BASE}/novidades`)) ?? { chamados: [], abertos: null },
  marcarVistos: (ids: number[]) => apiFetch<void>(`${BASE}/chamados/vistos`, { method: "PUT", body: JSON.stringify({ ids }) }),
};
