import { apiFetch } from "./apiClient";
import { lerSessao } from "../utils/sessao";
import type { EnvioTelemetria } from "../utils/games/monitorLocalJogo";

export interface LinhaTelemetria {
  jogo: string; tela: string; relatos: number;
  mediaFpsMedianas: number | null; mediaFpsPior5: number | null;
  mediaCargasMedianasMs: number | null; partidas: number; quedas: number;
}

export const gameTelemetriaService = {
  enviar: async (conta: string, relato: EnvioTelemetria) => {
    const sessao = lerSessao(sessionStorage);
    if (!sessao || String(sessao.usuario.id) !== conta) throw new Error("Sessão alterada.");
    await apiFetch<void>("/games/telemetria", { method: "POST", body: JSON.stringify(relato),
      headers: { Authorization: "Bearer " + sessao.token, "X-Obra": "" }, cache: "no-store" });
  },
  painel: (signal?: AbortSignal) => apiFetch<LinhaTelemetria[]>("/games/telemetria", { signal, cache: "no-store", headers: { "X-Obra": "" } }),
};
