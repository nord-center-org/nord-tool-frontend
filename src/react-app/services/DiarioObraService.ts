import { apiBlob, apiFetch } from "./apiClient";
import type { DiaObra, FotoDia } from "@/react-app/utils/diarioObra";

const BASE = "/diarios-obra";
const json = (b: unknown) => JSON.stringify(b);

/** Diário de obra (FUNC-09). A obra vai no cabeçalho X-Obra (apiClient). */
export const diarioObraService = {
  /** Dias da obra; `busca` procura no resumo e nas legendas (sem diferenciar acento e maiúscula). */
  listar: async (de?: string, ate?: string, busca?: string) => {
    const q = new URLSearchParams();
    if (de) q.set("de", de);
    if (ate) q.set("ate", ate);
    if (busca?.trim()) q.set("q", busca.trim());
    const s = q.toString();
    return (await apiFetch<DiaObra[]>(`${BASE}${s ? `?${s}` : ""}`)) ?? [];
  },
  periodo: async (de: string, ate: string) => (await apiFetch<DiaObra[]>(`${BASE}/periodo?de=${de}&ate=${ate}`)) ?? [],
  abrir: (id: number) => apiFetch<DiaObra>(`${BASE}/${id}`),
  abrirDia: (dtDia?: string) => apiFetch<DiaObra>(BASE, { method: "POST", body: json({ dtDia }) }),
  alterarResumo: (id: number, txResumo: string | null) => apiFetch<DiaObra>(`${BASE}/${id}`, { method: "PUT", body: json({ txResumo }) }),
  adicionarFoto: (id: number, imagem: Blob, nome: string, txLegenda: string | null) => {
    const corpo = new FormData();
    corpo.append("arquivo", imagem, nome);
    if (txLegenda) corpo.append("txLegenda", txLegenda);
    return apiFetch<FotoDia>(`${BASE}/${id}/fotos`, { method: "POST", body: corpo });
  },
  alterarFoto: (idFoto: number, txLegenda: string | null, nrOrdem?: number) =>
    apiFetch<FotoDia>(`${BASE}/fotos/${idFoto}`, { method: "PUT", body: json({ txLegenda, nrOrdem }) }),
  /** Nova ordem das fotos do dia (todos os ids, da primeira à última). */
  ordenarFotos: (id: number, ids: number[]) => apiFetch<DiaObra>(`${BASE}/${id}/fotos/ordem`, { method: "PUT", body: json({ ids }) }),
  excluirFoto: async (idFoto: number) => { await apiFetch(`${BASE}/fotos/${idFoto}`, { method: "DELETE" }); },
  imagem: (idFoto: number) => apiBlob(`${BASE}/fotos/${idFoto}/imagem`),
  fechar: (id: number, pdf: Uint8Array, nome: string) => {
    const corpo = new FormData();
    corpo.append("arquivo", new Blob([pdf as BlobPart], { type: "application/pdf" }), nome);
    return apiFetch<DiaObra>(`${BASE}/${id}/fechar`, { method: "POST", body: corpo });
  },
  /** Reabre o dia fechado com o motivo (obrigatório); o PDF atual fica guardado no histórico do dia. */
  reabrir: (id: number, txMotivo: string) => apiFetch<DiaObra>(`${BASE}/${id}/reabrir`, { method: "POST", body: json({ txMotivo }) }),
  pdf: (id: number) => apiBlob(`${BASE}/${id}/pdf`),
  /** PDF guardado numa linha do histórico do dia (versões anteriores). */
  pdfDoEvento: (id: number, idEvento: number) => apiBlob(`${BASE}/${id}/pdf/${idEvento}`),
  excluir: async (id: number) => { await apiFetch(`${BASE}/${id}`, { method: "DELETE" }); },
};
