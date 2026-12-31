import { apiFetch } from "./apiClient";
import type { Computador, ListaComputadores } from "@/react-app/utils/meuComputador";
import type { Presenca } from "@/react-app/utils/presencaExe";

export const computadorService = {
  listar: async (): Promise<ListaComputadores> =>
    (await apiFetch<ListaComputadores>("/computadores")) ?? { cdVersaoMinima: "0.0.0", computadores: [] },
  /** Pede ao Exe daquele computador para trazer o NordTool para a frente (SPEC-40 E013). */
  chamar: (cdAparelho: string) =>
    apiFetch<Computador>(`/computadores/${encodeURIComponent(cdAparelho)}/comandos`, { method: "POST", body: JSON.stringify({ cdComando: "MOSTRAR_NORDTOOL" }) }),
  /** Sinal do Exe (SPEC-40 E013): a cada minuto, com a pessoa logada. */
  registrarPresenca: (p: Presenca) =>
    apiFetch<Computador>("/computadores/presenca", { method: "POST", body: JSON.stringify(p) }),
};
