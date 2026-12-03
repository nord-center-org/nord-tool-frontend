import { apiFetch } from "./apiClient";
import type { EntregaProjeto, NovaEntrega, PessoaTrc } from "../utils/projetos";

const BASE = "/projetos";

/** Controle de projetos (entregas de folhas) da obra escolhida no topo. */
export const projetoService = {
  pessoas: async () => (await apiFetch<PessoaTrc[]>(`${BASE}/pessoas`)) ?? [],
  entregas: async () => (await apiFetch<EntregaProjeto[]>(`${BASE}/entregas`)) ?? [],
  registrar: (f: NovaEntrega) => apiFetch<EntregaProjeto>(`${BASE}/entregas`, { method: "POST", body: JSON.stringify(f) }),
  excluir: (id: number) => apiFetch<void>(`${BASE}/entregas/${id}`, { method: "DELETE" }),
};
