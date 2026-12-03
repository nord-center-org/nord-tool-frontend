import { apiBlob, apiFetch } from "./apiClient";
import type { FotoRelatorio, ItemRelatorio, StatusRelatorio } from "../utils/relatorioFotografico";
import type { EquipeCompartilhavel, PessoaCompartilhavel } from "../utils/compartilhamento";

export type FonteRelatorio = "HELVETICA" | "TIMES" | "COURIER";
export type TipoImagemModelo = "fundo" | "icone";

export interface ModeloItem { id?: number; nrOrdem?: number; nmItem: string; txOrientacao: string | null }
export interface ModeloRelatorio {
  id: number; nmModelo: string; txDescricao: string | null; nrFotosPagina: number; cdLayout: string; inAtivo: boolean; nrVersao: number; itens: ModeloItem[];
  cdFonte: FonteRelatorio; inCabecalho: boolean; nrOpacidadeFundo: number; inFundo: boolean; inIcone: boolean;
}
export interface ModeloForm {
  nmModelo: string; txDescricao: string | null; cdLayout: string; inAtivo: boolean; nrVersao?: number;
  cdFonte: FonteRelatorio; inCabecalho: boolean; nrOpacidadeFundo: number;
  itens: Array<{ nmItem: string; txOrientacao: string | null }>;
}

export interface RelatorioFotografico {
  id: number; nmTitulo: string; nmLocal: string | null; dtRelatorio: string; nrFotosPagina: number; cdLayout: string; cdStatus: StatusRelatorio;
  idModelo: number | null; nmModelo: string | null; idFase: number | null; nmFase: string | null;
  idAutor: number; nmAutor: string | null; qtFotos: number; nrVersao: number;
  /** v2: é de quem está logado (false = compartilhado comigo ou, para o administrador, de outra pessoa). */
  inProprio?: boolean;
  /** v2: com quem está compartilhado. */
  idsCompartilhados?: number[];
  /** Só no detalhe. */
  itens?: ItemRelatorio[];
}

export interface ItemForm { id?: number; nmItem: string; txOrientacao: string | null; txResposta: string | null }
export interface RelatorioForm {
  nmTitulo: string; nmLocal: string | null; dtRelatorio: string; cdLayout?: string; idModelo?: number | null;
  nrVersao?: number; itens?: ItemForm[];
}

export type PosicaoFoto = { deslocamento: -1 | 1 } | { idItemDestino: number };

const BASE = "/relatorios-fotograficos";
const json = (c: unknown) => JSON.stringify(c);

export const relatorioFotograficoService = {
  modelos: async () => (await apiFetch<ModeloRelatorio[]>(`${BASE}/modelos`)) ?? [],
  criarModelo: (f: ModeloForm) => apiFetch<ModeloRelatorio>(`${BASE}/modelos`, { method: "POST", body: json(f) }),
  alterarModelo: (id: number, f: ModeloForm) => apiFetch<ModeloRelatorio>(`${BASE}/modelos/${id}`, { method: "PUT", body: json(f) }),

  listar: async () => (await apiFetch<RelatorioFotografico[]>(BASE)) ?? [],
  detalhar: (id: number) => apiFetch<RelatorioFotografico>(`${BASE}/${id}`),
  /** v2: o relatório é de quem cria (não depende mais de obra/fase). */
  criar: (f: RelatorioForm) => apiFetch<RelatorioFotografico>(BASE, { method: "POST", body: json(f) }),
  compartilhar: async (id: number, idsUsuarios: number[]) =>
    (await apiFetch<RelatorioFotografico>(`${BASE}/${id}/compartilhamento`, { method: "PUT", body: json({ idsUsuarios }) }))?.idsCompartilhados ?? idsUsuarios,
  pessoas: async () => (await apiFetch<PessoaCompartilhavel[]>(`${BASE}/pessoas`)) ?? [],
  equipes: async () => (await apiFetch<EquipeCompartilhavel[]>(`${BASE}/equipes`)) ?? [],
  alterar: (id: number, f: RelatorioForm) => apiFetch<RelatorioFotografico>(`${BASE}/${id}`, { method: "PUT", body: json(f) }),
  /** v3: troca o modelo (idModelo nulo = sem modelo); itens e layout do modelo se pedido. */
  trocarModelo: (id: number, troca: { idModelo: number | null; nrVersao: number; inAdicionarItens: boolean; inUsarLayout: boolean }) =>
    apiFetch<RelatorioFotografico>(`${BASE}/${id}/modelo`, { method: "PUT", body: json(troca) }),
  alterarStatus: (id: number, cdStatus: StatusRelatorio, nrVersao: number) =>
    apiFetch<RelatorioFotografico>(`${BASE}/${id}/status`, { method: "PUT", body: json({ cdStatus, nrVersao }) }),
  excluir: async (id: number, nrVersao: number) => { await apiFetch(`${BASE}/${id}?nrVersao=${nrVersao}`, { method: "DELETE" }); },

  adicionarFoto: (idItem: number, imagem: Blob, nome: string, txLegenda: string | null) => {
    const corpo = new FormData();
    corpo.append("arquivo", imagem, nome);
    if (txLegenda) corpo.append("txLegenda", txLegenda);
    return apiFetch<FotoRelatorio>(`${BASE}/itens/${idItem}/fotos`, { method: "POST", body: corpo });
  },
  alterarFoto: (id: number, txLegenda: string | null, nrOrdem?: number) =>
    apiFetch<FotoRelatorio>(`${BASE}/fotos/${id}`, { method: "PUT", body: json({ txLegenda, nrOrdem }) }),
  posicionarFoto: (id: number, posicao: PosicaoFoto) =>
    apiFetch<FotoRelatorio[]>(`${BASE}/fotos/${id}/posicao`, { method: "PUT", body: json(posicao) }),
  excluirFoto: async (id: number) => { await apiFetch(`${BASE}/fotos/${id}`, { method: "DELETE" }); },
  imagem: (id: number) => apiBlob(`${BASE}/fotos/${id}/imagem`),
  /** Troca a imagem (depois de cortar, girar ou marcar); legenda e ordem ficam. */
  trocarImagem: (id: number, imagem: Blob) => {
    const corpo = new FormData();
    corpo.append("arquivo", imagem, `foto-${id}.jpg`);
    return apiFetch<FotoRelatorio>(`${BASE}/fotos/${id}/imagem`, { method: "PUT", body: corpo });
  },

  imagemModelo: (id: number, tipo: TipoImagemModelo) => apiBlob(`${BASE}/modelos/${id}/imagens/${tipo}`),
  enviarImagemModelo: (id: number, tipo: TipoImagemModelo, imagem: Blob, nome: string) => {
    const corpo = new FormData();
    corpo.append("arquivo", imagem, nome);
    return apiFetch<ModeloRelatorio>(`${BASE}/modelos/${id}/imagens/${tipo}`, { method: "POST", body: corpo });
  },
  removerImagemModelo: (id: number, tipo: TipoImagemModelo) =>
    apiFetch<ModeloRelatorio>(`${BASE}/modelos/${id}/imagens/${tipo}`, { method: "DELETE" }),
};
