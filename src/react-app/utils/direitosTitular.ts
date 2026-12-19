export interface SituacaoExclusao {
  pendente: boolean;
  pedidoEm: string | null;
  cancelavelAte: string | null;
}

const relogio = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

export function prazoEncerrado(prazo: string | null, agora: Date): boolean {
  const m = prazo?.match(/^(\d{2})\/(\d{2})\/(\d{4}) às (\d{2}):(\d{2})$/);
  if (!m) return false;
  const [, dia, mes, ano, hora, minuto] = m;
  const campos = Object.fromEntries(relogio.formatToParts(agora).map(p => [p.type, p.value]));
  return campos.year + campos.month + campos.day + campos.hour + campos.minute > ano + mes + dia + hora + minuto;
}

export function nomeConfere(nome: string, digitado: string): boolean {
  return nome.trim().length > 0 && digitado.trim().normalize("NFC") === nome.trim().normalize("NFC");
}

export function mensagemDireito(acao: "baixar" | "pedir" | "cancelar" | "consultar", status?: number, codigo?: string): string {
  if (codigo === "ULTIMO_ADMIN") return "Transfira a administração da empresa para outra pessoa antes de pedir a exclusão.";
  if (acao === "baixar" && (status === 429 || codigo === "EXPORTACAO_LIMITE")) {
    return "Você já baixou todos os seus dados nas últimas 24 horas. Tente novamente depois desse prazo.";
  }
  if (acao === "cancelar" && status === 404) return "Não há pedido que possa ser cancelado. Confira a situação atual.";
  if (acao === "pedir" && status === 429) return "Muitas tentativas. Aguarde e tente novamente.";
  if (acao === "pedir" && status === 400) return "Não foi possível confirmar a senha. Confira e tente novamente.";
  if (acao === "pedir" && (status === 409 || codigo === "EXCLUSAO_JA_PEDIDA")) return "Já existe um pedido. Confira a situação abaixo.";
  if (acao === "pedir") return "Não foi possível registrar a exclusão. Confira a situação antes de tentar novamente.";
  if (acao === "cancelar") return "Não foi possível cancelar. Confira a situação antes de tentar novamente.";
  if (acao === "consultar") return "Não foi possível consultar a situação da exclusão.";
  return "Não foi possível baixar seus dados. Tente novamente.";
}
