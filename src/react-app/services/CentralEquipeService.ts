import { apiFetch } from "./apiClient";
import type { PosicaoCena } from "@/react-app/utils/centralEquipe/cenas";
import type { Entregas } from "@/react-app/utils/centralEquipe/entregas";

export interface IntegranteCentral {
  slug: string;
  nome: string;
  sobrenome: string | null;
  cargo: string;
  historia: string;
  especialidades: string[];
  natureza: "HUMANO" | "IA";
  provedor: string | null;
  ordem: number;
  cor: string;
  posicaoCena: PosicaoCena | null;
}

export const centralEquipeService = {
  integrantes: (signal: AbortSignal) => apiFetch<IntegranteCentral[]>("/central-equipe/integrantes", { signal }),
};

/** Central da Equipe v2: PRs e Actions do GitHub (só ADMIN da Central). */
export const centralEntregasService = {
  entregas: (signal?: AbortSignal) => apiFetch<Entregas>("/central-equipe/entregas", { signal }),
};
