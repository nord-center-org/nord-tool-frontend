/** Aviso de conexão (SPEC-40 E115, parte 1): o que a tela mostra quando a internet cai e quando volta. */
export type EstadoConexao = "online" | "offline" | "voltou";
export const TEMPO_VOLTOU_MS = 4000;

/** Próximo estado. "voltou" só aparece quando estava sem internet, e some sozinho depois. */
export function mudarConexao(atual: EstadoConexao, evento: "online" | "offline" | "tempo"): EstadoConexao {
  if (evento === "offline") return "offline";
  if (evento === "online") return atual === "offline" ? "voltou" : atual;
  return atual === "voltou" ? "online" : atual;
}

export const FRASE: Record<Exclude<EstadoConexao, "online">, string> = {
  offline: "Sem internet. O que está na tela pode estar desatualizado, e as mudanças não vão ser gravadas até a conexão voltar.",
  voltou: "A internet voltou. Se alguma mudança deu erro enquanto estava sem conexão, faça de novo.",
};
