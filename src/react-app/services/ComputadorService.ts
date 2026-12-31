import { apiFetch } from "./apiClient";
import type { ListaComputadores } from "@/react-app/utils/meuComputador";

export const computadorService = {
  listar: async (): Promise<ListaComputadores> =>
    (await apiFetch<ListaComputadores>("/computadores")) ?? { cdVersaoMinima: "0.0.0", computadores: [] },
};
