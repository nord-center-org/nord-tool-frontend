import { apiBlob, apiFetch } from "./apiClient";
import type { DiaObra, FotoDia } from "@/react-app/utils/diarioObra";

const BASE = "/diarios-obra";
const json = (b: unknown) => JSON.stringify(b);

/** Diário de obra (FUNC-09). A obra vai no cabeçalho X-Obra (apiClient). */
export const diarioObraService = {
  listar: async (de?: string, ate?: string) => {
    const q = new URLSearchParams();
    if (de) q.set("de", de);
    if (ate) q.set("ate", ate);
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
  excluirFoto: async (idFoto: number) => { await apiFetch(`${BASE}/fotos/${idFoto}`, { method: "DELETE" }); },
  imagem: (idFoto: number) => apiBlob(`${BASE}/fotos/${idFoto}/imagem`),
  fechar: (id: number, pdf: Uint8Array, nome: string) => {
    const corpo = new FormData();
    corpo.append("arquivo", new Blob([pdf as BlobPart], { type: "application/pdf" }), nome);
    return apiFetch<DiaObra>(`${BASE}/${id}/fechar`, { method: "POST", body: corpo });
  },
  reabrir: (id: number) => apiFetch<DiaObra>(`${BASE}/${id}/reabrir`, { method: "POST" }),
  pdf: (id: number) => apiBlob(`${BASE}/${id}/pdf`),
  excluir: async (id: number) => { await apiFetch(`${BASE}/${id}`, { method: "DELETE" }); },
};
