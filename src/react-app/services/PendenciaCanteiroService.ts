import { apiBlob, apiFetch } from "./apiClient";
import type { PendenciaCanteiro } from "@/react-app/utils/pendenciasCanteiro";

const BASE = "/pendencias-canteiro";

/** Pendências do canteiro da obra escolhida no perfil (X-Obra). */
export const pendenciaCanteiroService = {
  listar: async (todas = false) => (await apiFetch<PendenciaCanteiro[]>(`${BASE}${todas ? "?todas=true" : ""}`)) ?? [],
  criar: (local: string, descricao: string, foto: Blob, nome: string) => {
    const corpo = new FormData();
    corpo.append("local", local);
    corpo.append("descricao", descricao);
    corpo.append("foto", foto, nome);
    return apiFetch<PendenciaCanteiro>(BASE, { method: "POST", body: corpo });
  },
  revisar: (id: number, situacao: "CORRIGIDA" | "NAO_CORRIGIDA", observacao: string, foto: { blob: Blob; nome: string } | null) => {
    const corpo = new FormData();
    corpo.append("situacao", situacao);
    if (observacao.trim()) corpo.append("observacao", observacao.trim());
    if (foto) corpo.append("foto", foto.blob, foto.nome);
    return apiFetch<PendenciaCanteiro>(`${BASE}/${id}/revisoes`, { method: "POST", body: corpo });
  },
  excluir: (id: number) => apiFetch<void>(`${BASE}/${id}`, { method: "DELETE" }),
  foto: (idRegistro: number) => apiBlob(`${BASE}/fotos/${idRegistro}`),
};
