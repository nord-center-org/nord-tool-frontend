import { apiFetch } from "./apiClient";
import type { ModeloImportacao, RegistroTreinamento, ResultadoImportacao } from "../utils/treinamentos";

export interface ModeloForm { nmModelo: string; colunas: string[]; destinos: Record<string, string> }
export interface ImportacaoForm { linhas: Record<string, string>[]; treinamentoPadrao?: string | null; simular: boolean; linhaCabecalho?: number }

const BASE = "/treinamentos";
const json = (c: unknown) => JSON.stringify(c);

/** Controle de treinamentos (TRC) da obra escolhida no topo. */
export const treinamentoService = {
  modelos: async () => (await apiFetch<ModeloImportacao[]>(`${BASE}/modelos`)) ?? [],
  criarModelo: (f: ModeloForm) => apiFetch<ModeloImportacao>(`${BASE}/modelos`, { method: "POST", body: json(f) }),
  alterarModelo: (id: number, f: ModeloForm) => apiFetch<ModeloImportacao>(`${BASE}/modelos/${id}`, { method: "PUT", body: json(f) }),
  excluirModelo: (id: number) => apiFetch<void>(`${BASE}/modelos/${id}`, { method: "DELETE" }),
  registros: async () => (await apiFetch<RegistroTreinamento[]>(`${BASE}/registros`)) ?? [],
  importar: (f: ImportacaoForm) => apiFetch<ResultadoImportacao>(`${BASE}/importar`, { method: "POST", body: json(f) }),
  excluirRegistro: (id: number) => apiFetch<void>(`${BASE}/registros/${id}`, { method: "DELETE" }),
};
