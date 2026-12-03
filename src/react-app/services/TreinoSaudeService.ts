import { apiFetch } from "./apiClient";
import type { ItemDieta, PerfilDieta } from "@/react-app/utils/saude";

/** Prato de um dia; a receita usa o mesmo formato com dtPrato nulo (nmPrato é o nome da receita). */
export interface Prato { id: number; dtPrato: string | null; nmPrato: string; itens: ItemDieta[] }
export interface PratoForm { dtPrato?: string | null; nmPrato: string; itens: ItemDieta[] }
export interface Medida {
  id: number; dtMedida: string; nrPesoKg: number | null; nrPescocoCm: number | null; nrCinturaCm: number | null; nrQuadrilCm: number | null;
  nrPeitoCm: number | null; nrBracoCm: number | null; nrCoxaCm: number | null; txObservacao: string | null;
}
export type MedidaForm = Omit<Medida, "id">;

const B = "/treinos";
const json = (c: unknown) => JSON.stringify(c);

/** Treinos v2 (FUNC-15): dieta e medidas corporais do usuário logado. */
export const treinoSaudeService = {
  perfil: () => apiFetch<PerfilDieta | null>(`${B}/dieta/perfil`),
  salvarPerfil: (p: PerfilDieta) => apiFetch<PerfilDieta>(`${B}/dieta/perfil`, { method: "PUT", body: json(p) }),
  pratos: async (de: string, ate: string) => (await apiFetch<Prato[]>(`${B}/dieta/pratos?de=${de}&ate=${ate}`)) ?? [],
  criarPrato: (f: PratoForm) => apiFetch<Prato>(`${B}/dieta/pratos`, { method: "POST", body: json(f) }),
  excluirPrato: async (id: number) => { await apiFetch(`${B}/dieta/pratos/${id}`, { method: "DELETE" }); },
  receitas: async () => (await apiFetch<Prato[]>(`${B}/dieta/receitas`)) ?? [],
  criarReceita: (f: PratoForm) => apiFetch<Prato>(`${B}/dieta/receitas`, { method: "POST", body: json(f) }),
  excluirReceita: async (id: number) => { await apiFetch(`${B}/dieta/receitas/${id}`, { method: "DELETE" }); },
  medidas: async () => (await apiFetch<Medida[]>(`${B}/medidas`)) ?? [],
  salvarMedida: (f: MedidaForm) => apiFetch<Medida>(`${B}/medidas`, { method: "PUT", body: json(f) }),
  excluirMedida: async (id: number) => { await apiFetch(`${B}/medidas/${id}`, { method: "DELETE" }); },
};
