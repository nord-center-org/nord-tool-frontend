import { apiBlob, apiFetch } from "./apiClient";
import type { MarcacaoApartamento, ResumoApartamento, SituacaoMarcacao } from "@/react-app/utils/pendenciasApartamento";

const BASE = "/pendencias-apartamento";

/** Marcações das atividades da Escadinha por apartamento (obra escolhida no perfil). */
export const pendenciaApartamentoService = {
  resumo: async () => (await apiFetch<ResumoApartamento[]>(`${BASE}/resumo`)) ?? [],
  marcacoes: async (idApartamento: number) => (await apiFetch<MarcacaoApartamento[]>(`${BASE}?apartamento=${idApartamento}`)) ?? [],
  marcar: (f: {
    idApartamento: number; idTorre: number; chave: string; atividade: string; situacao: SituacaoMarcacao; descricao: string;
    foto: { blob: Blob; nome: string } | null;
  }) => {
    const corpo = new FormData();
    corpo.append("apartamento", String(f.idApartamento));
    corpo.append("torre", String(f.idTorre));
    corpo.append("chave", f.chave);
    corpo.append("atividade", f.atividade);
    corpo.append("situacao", f.situacao);
    if (f.descricao.trim()) corpo.append("descricao", f.descricao.trim());
    if (f.foto) corpo.append("foto", f.foto.blob, f.foto.nome);
    return apiFetch<MarcacaoApartamento>(BASE, { method: "POST", body: corpo });
  },
  foto: (id: number) => apiBlob(`${BASE}/fotos/${id}`),
};
