import { apiFetch } from "./apiClient";

export type TipoMapa = "LIVRE" | "FLUXO";

export interface MapaSalvo {
  id: number; cdTipo: TipoMapa; nmTitulo: string; nrVersao: number; idDono: number; nmDono: string | null; nmAlteracao: string | null;
  dhCriacao: string; dhAlteracao: string;
  /** JSON do mapa; só com o mapa aberto. */
  txConteudo?: string;
}

const BASE = "/mapas-mentais";

export const mapaMentalService = {
  listar: async (tipo: TipoMapa) => (await apiFetch<MapaSalvo[]>(`${BASE}?tipo=${tipo}`)) ?? [],
  abrir: (id: number) => apiFetch<MapaSalvo>(`${BASE}/${id}`),
  criar: (cdTipo: TipoMapa, nmTitulo: string, txConteudo?: string) => apiFetch<MapaSalvo>(BASE, { method: "POST", body: JSON.stringify({ cdTipo, nmTitulo, txConteudo }) }),
  salvar: (id: number, nrVersao: number, dados: { nmTitulo?: string; txConteudo?: string }) =>
    apiFetch<MapaSalvo>(`${BASE}/${id}`, { method: "PUT", body: JSON.stringify({ ...dados, nrVersao }) }),
  excluir: async (id: number) => { await apiFetch(`${BASE}/${id}`, { method: "DELETE" }); },
};
