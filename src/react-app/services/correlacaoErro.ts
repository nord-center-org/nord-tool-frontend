/** O backend ecoa UUIDs de requisição. Não exibir nem reenviar valores fora do formato. */
export function normalizarCorrelacao(valor: unknown): string | undefined {
  return typeof valor === "string" && /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(valor)
    ? valor
    : undefined;
}

export const MENSAGEM_FALHA_SERVIDOR = "Não foi possível concluir esta ação. Tente novamente.";
