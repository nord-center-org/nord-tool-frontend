import { apiFetch } from "./apiClient";
import type { ConfigCiclo, EventoFv, FvRegistro, InicioCiclo, StatusEmLote, StatusFv } from "../utils/fvs";

export interface FvForm { idTorre?: number; pavimento?: string; ciclo?: string; nome: string; link?: string | null; status?: StatusFv; motivo?: string | null }
export interface InicioRegistrado { idTorre: number; cdPavimento: string; cdCiclo: string; dhInicio: string; semPendencias: boolean }

const BASE = "/fvs";
const json = (c: unknown) => JSON.stringify(c);

/** Controle de FVs por ciclo da Escadinha (obra escolhida no topo). */
export const fvService = {
  config: async () => (await apiFetch<ConfigCiclo[]>(`${BASE}/config`)) ?? [],
  configurar: (ciclo: string, fvs: string[]) => apiFetch<ConfigCiclo>(`${BASE}/config/${encodeURIComponent(ciclo)}`, { method: "PUT", body: json({ fvs }) }),
  /** Inícios já gravados no backend (para saber quais pavimentos ainda não viraram pendência). */
  inicios: async () => (await apiFetch<InicioRegistrado[]>(`${BASE}/inicios`)) ?? [],
  /** gerarPendencias = false grava os inícios sem criar as FVs pendentes ("só os próximos inícios"). */
  registrarInicios: (inicios: InicioCiclo[], gerarPendencias = true) =>
    apiFetch<{ novos: number; pendencias: number }>(`${BASE}/inicios`, { method: "POST", body: json(gerarPendencias ? { inicios } : { inicios, gerarPendencias }) }),
  registros: async () => (await apiFetch<FvRegistro[]>(`${BASE}/registros`)) ?? [],
  cadastrar: (f: FvForm) => apiFetch<FvRegistro>(`${BASE}/registros`, { method: "POST", body: json(f) }),
  alterar: (id: number, f: FvForm) => apiFetch<FvRegistro>(`${BASE}/registros/${id}`, { method: "PUT", body: json(f) }),
  excluir: (id: number) => apiFetch<void>(`${BASE}/registros/${id}`, { method: "DELETE" }),
  historico: async (id: number) => (await apiFetch<EventoFv[]>(`${BASE}/registros/${id}/historico`)) ?? [],
  abrirReinspecao: (id: number) => apiFetch<FvRegistro>(`${BASE}/registros/${id}/reinspecao`, { method: "POST" }),
  alterarStatus: (ids: number[], status: StatusFv, motivo?: string) =>
    apiFetch<StatusEmLote>(`${BASE}/registros/status`, { method: "PUT", body: json({ ids, status, motivo: motivo ?? null }) }),
};
