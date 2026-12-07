import { apiFetch } from "./apiClient";

/** Arquivos que podem ser compartilhados: o caderno (fase 1) e, desde a v2, planilhas e documentos do Bloco. */
export type RecursoCompartilhado = "CADERNO" | "ARQUIVO_BLOCO";
export type AlcanceCompartilhamento = "USUARIO" | "EQUIPE" | "OBRA";
export type NivelCompartilhamento = "VER" | "EDITAR";
export type MeuNivelArquivo = NivelCompartilhamento | "DONO";

export interface ItemCompartilhamento {
  cdAlcance: AlcanceCompartilhamento;
  idAlvo: number;
  nmAlvo: string | null;
  cdNivel: NivelCompartilhamento;
  /** Quantas pessoas o alcance cobre (equipe/obra). */
  qtPessoas: number | null;
  dhCriacao: string;
}

export interface AcessoArquivo {
  idDono: number;
  nmDono: string | null;
  /** null: administrador do módulo sem acesso ao conteúdo. */
  cdMeuNivel: MeuNivelArquivo | null;
  itens: ItemCompartilhamento[] | null;
}

export interface HistoricoCompartilhamento {
  cdAlcance: AlcanceCompartilhamento;
  idAlvo: number;
  nmAlvo: string | null;
  cdNivelAntes: NivelCompartilhamento | null;
  cdNivelDepois: NivelCompartilhamento | null;
  nmAutor: string | null;
  dhRegistro: string;
}

export interface AlvosCompartilhamento {
  pessoas: { id: number; nmNome: string; nmCargo?: string | null }[];
  equipes: { id: number; nmEquipe: string; nmObra?: string | null; idsMembros?: number[] | null }[];
  obras: { id: number; nmObra: string }[];
}

const BASE = "/compartilhamentos";

export const compartilhamentoService = {
  acessos: (recurso: RecursoCompartilhado, id: number) => apiFetch<AcessoArquivo>(`${BASE}/${recurso}/${id}`),
  definir: (recurso: RecursoCompartilhado, id: number, cdAlcance: AlcanceCompartilhamento, idAlvo: number, cdNivel: NivelCompartilhamento) =>
    apiFetch<AcessoArquivo>(`${BASE}/${recurso}/${id}`, { method: "PUT", body: JSON.stringify({ cdAlcance, idAlvo, cdNivel }) }),
  remover: (recurso: RecursoCompartilhado, id: number, cdAlcance: AlcanceCompartilhamento, idAlvo: number) =>
    apiFetch<AcessoArquivo>(`${BASE}/${recurso}/${id}/${cdAlcance}/${idAlvo}`, { method: "DELETE" }),
  historico: async (recurso: RecursoCompartilhado, id: number) =>
    (await apiFetch<HistoricoCompartilhamento[]>(`${BASE}/${recurso}/${id}/historico`)) ?? [],
  alvos: async (recurso: RecursoCompartilhado): Promise<AlvosCompartilhamento> => {
    const r = await apiFetch<Partial<AlvosCompartilhamento>>(`${BASE}/alvos?recurso=${recurso}`);
    return { pessoas: r?.pessoas ?? [], equipes: r?.equipes ?? [], obras: r?.obras ?? [] };
  },
};
