// Janela de quadros em trânsito; não atrasa nem acumula a execução no convidado.
export function criarJanelaDePulsosSnes() {
  const enviados = [];
  let rtt = 0;
  return {
    limpar() { enviados.length = 0; rtt = 0; },
    registrar(agora, quantidade) {
      for (let i = 0; i < quantidade; i++) enviados.push(agora);
    },
    confirmar(agora) {
      const inicio = enviados.shift();
      if (inicio === undefined) return;
      const amostra = Math.max(0, agora - inicio);
      // Sobe ao notar o atraso; desce aos poucos para não oscilar com o jitter.
      rtt = Math.max(amostra, rtt * 0.98);
    },
    vagas(passo, naFila = 0) {
      const limite = Math.min(60, Math.max(18, Math.ceil(rtt / passo) + 4));
      return Math.max(0, limite - enviados.length - naFila);
    },
  };
}