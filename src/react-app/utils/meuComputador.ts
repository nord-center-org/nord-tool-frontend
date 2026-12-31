/** Regras puras do painel "Meu computador" (SPEC-40 E014), separadas da tela para ter teste. */

export interface Computador {
  cdAparelho: string;
  nmAparelho: string;
  cdVersao: string;
  cdPlataforma: string;
  /** Instante ISO do último sinal do Exe. */
  dhUltimaPresenca: string;
  inOnline: boolean;
  inAbaixoDaMinima: boolean;
  /** Comandos pedidos que o Exe ainda não buscou (SPEC-40 E013). */
  cdComandos?: string[];
}

export interface ListaComputadores {
  cdVersaoMinima: string;
  computadores: Computador[];
}

/** "agora", "há 5 minutos", "há 3 horas", "há 2 dias": quanto tempo desde o último sinal. */
export function descreverUltimoSinal(iso: string, agora: Date = new Date()): string {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "sem sinal";
  const minutos = Math.max(0, Math.floor((agora.getTime() - t) / 60_000));
  if (minutos < 1) return "agora";
  if (minutos < 60) return minutos === 1 ? "há 1 minuto" : `há ${minutos} minutos`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return horas === 1 ? "há 1 hora" : `há ${horas} horas`;
  const dias = Math.floor(horas / 24);
  return dias === 1 ? "há 1 dia" : `há ${dias} dias`;
}

/** A versão mínima só aparece quando bloqueia algo (0.0.0 é "sem mínima"). */
export function temVersaoMinima(versao: string): boolean {
  return /^\d+\.\d+\.\d+$/.test(versao) && versao !== "0.0.0";
}

/** Texto do estado de um computador, do mais urgente para o mais calmo. */
export function estadoDoComputador(c: Computador): { texto: string; tom: "alerta" | "ok" | "neutro" } {
  if (c.inAbaixoDaMinima) return { texto: "Precisa atualizar o NordTool", tom: "alerta" };
  if (c.inOnline) return { texto: "Online", tom: "ok" };
  return { texto: "Offline", tom: "neutro" };
}

/** O botão "Trazer para a frente" só aparece para outro computador online, sem o mesmo pedido esperando. */
export function podeChamar(c: Computador, idDesteAparelho: string | null): boolean {
  return c.inOnline && c.cdAparelho !== idDesteAparelho && !(c.cdComandos ?? []).includes("MOSTRAR_NORDTOOL");
}
