type EstadoVoltar = {
  armada: boolean;
  mesmoEndereco: boolean;
  chaveAtual: string;
  chaveDestino: string;
  marcadorDestino: unknown;
  marcadorDaEntrada: string;
  limpando: boolean;
};

/** Uma entrada interna nunca deve ser interpretada como uma troca de rota. */
export function decidirVoltarSobreposicao(estado: EstadoVoltar): "rota" | "limpar" | "fechar" {
  if (!estado.armada || !estado.mesmoEndereco || estado.chaveAtual !== estado.chaveDestino
      || estado.marcadorDestino === estado.marcadorDaEntrada) return "rota";
  return estado.limpando ? "limpar" : "fechar";
}
