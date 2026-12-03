import { apiFetch } from "./apiClient";
import type { ConfigCiclo, FvRegistro, InicioCiclo, StatusFv } from "../utils/fvs";

export interface FvForm { idTorre?: number; pavimento?: string; ciclo?: string; nome: string; link?: string | null; status?: StatusFv }

const BASE = "/fvs";
const json = (c: unknown) => JSON.stringify(c);

/** Controle de FVs por ciclo da Escadinha (obra escolhida no topo). */
export const fvService = {
  config: async () => (await apiFetch<ConfigCiclo[]>(`${BASE}/config`)) ?? [],
  configurar: (ciclo: string, fvs: string[]) => apiFetch<ConfigCiclo>(`${BASE}/config/${encodeURIComponent(ciclo)}`, { method: "PUT", body: json({ fvs }) }),
  registrarInicios: (inicios: InicioCiclo[]) =>
    apiFetch<{ novos: number; pendencias: number }>(`${BASE}/inicios`, { method: "POST", body: json({ inicios }) }),
  registros: async () => (await apiFetch<FvRegistro[]>(`${BASE}/registros`)) ?? [],
  cadastrar: (f: FvForm) => apiFetch<FvRegistro>(`${BASE}/registros`, { method: "POST", body: json(f) }),
  alterar: (id: number, f: FvForm) => apiFetch<FvRegistro>(`${BASE}/registros/${id}`, { method: "PUT", body: json(f) }),
  excluir: (id: number) => apiFetch<void>(`${BASE}/registros/${id}`, { method: "DELETE" }),
};
