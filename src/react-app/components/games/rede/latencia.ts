/**
 * Diagnóstico de latência, etapa 30 do plano NordGames: ida e volta por vaga, com média, p95 e o aviso da sala
 * acima de 50 ms. Só mede: quem manda e devolve o eco é o canal da vaga (Espelho por WebRTC ou a sala por
 * WebSocket), que liga isto na etapa 29 (canal direto). Hoje o ClienteSala só manda um ping de manutenção a cada
 * 20 s, sem medir.
 *
 * O número é a ida e volta (RTT), não o atraso de um lado só: metade dele só vale como estimativa quando os dois
 * caminhos são parecidos.
 */
export const LIMITE_AVISO_MS = 50;
const JANELA = 30;

export interface Eco { t: "lat"; seq: number; em: number }
/**
 * {@code ok}: há amostras. {@code sem-resposta}: pedidos venceram e nenhum eco voltou (vaga caída ou 100% de perda).
 * {@code aguardando}: pedido feito, ainda dentro do prazo. Os tempos ficam null sem amostra.
 */
export type EstadoLatencia = "ok" | "sem-resposta" | "aguardando";
export interface Leitura {
  vaga: number; estado: EstadoLatencia; ultimaMs: number | null; mediaMs: number | null; p95Ms: number | null;
  amostras: number; perdidas: number;
}

export class MedidorLatencia {
  private seq = 0;
  private readonly pendentes = new Map<number, { vaga: number; em: number }>();
  private readonly amostras = new Map<number, number[]>();
  private readonly perdas = new Map<number, number>();
  /**
   * Pedidos feitos depois do último eco válido que venceram sem eco: maior que zero quer dizer que a vaga parou de
   * responder. Um pedido mais antigo que esse eco conta só no total de perdas, porque o eco mais novo já prova que
   * a vaga responde (ecos podem chegar fora de ordem).
   */
  private readonly seguidas = new Map<number, number>();
  /** {@code seq} do pedido mais novo que teve eco válido, por vaga. */
  private readonly ultimoEco = new Map<number, number>();
  private readonly prazoMs: number;
  constructor(prazoMs = 2000) { this.prazoMs = prazoMs; }

  /** Mensagem a mandar pela vaga. O outro lado devolve o mesmo {@code seq}. */
  criar(vaga: number, agoraMs: number): Eco {
    this.expirar(agoraMs);
    const seq = ++this.seq;
    this.pendentes.set(seq, { vaga, em: agoraMs });
    return { t: "lat", seq, em: agoraMs };
  }

  /**
   * Eco recebido pelo canal da {@code vaga}. Volta a ida e volta em ms, ou null se o eco é desconhecido, repetido,
   * chegou tarde ou veio de outra vaga. O eco de outra vaga não consome o pedido: ele continua esperando o dono.
   */
  receber(seq: number, agoraMs: number, vaga: number): number | null {
    const p = this.pendentes.get(seq);
    if (!p || p.vaga !== vaga || !Number.isFinite(agoraMs)) return null;
    this.pendentes.delete(seq);
    const rtt = agoraMs - p.em;
    if (!(rtt >= 0) || rtt > this.prazoMs) { this.perder(p.vaga, seq); return null; }
    if (seq > (this.ultimoEco.get(p.vaga) ?? 0)) {
      this.ultimoEco.set(p.vaga, seq);
      this.seguidas.set(p.vaga, 0);
    }
    const lista = this.amostras.get(p.vaga) ?? [];
    lista.push(rtt); if (lista.length > JANELA) lista.shift();
    this.amostras.set(p.vaga, lista);
    return rtt;
  }

  private perder(vaga: number, seq: number) {
    this.perdas.set(vaga, (this.perdas.get(vaga) ?? 0) + 1);
    if (seq > (this.ultimoEco.get(vaga) ?? 0)) this.seguidas.set(vaga, (this.seguidas.get(vaga) ?? 0) + 1);
  }
  private expirar(agoraMs: number) {
    for (const [seq, p] of this.pendentes) if (agoraMs - p.em > this.prazoMs) { this.pendentes.delete(seq); this.perder(p.vaga, seq); }
  }

  /**
   * Leitura da vaga. Com {@code agoraMs}, vence antes os pedidos fora do prazo, para uma vaga que parou de
   * responder aparecer como {@code sem-resposta} mesmo sem pedido novo. Vale também para quem já tinha amostras:
   * um pedido vencido depois do último eco recebido marca {@code sem-resposta}, e os tempos ficam como os últimos
   * conhecidos. O próximo eco recebido volta para {@code ok}. Null só para vaga nunca medida.
   */
  leitura(vaga: number, agoraMs?: number): Leitura | null {
    if (agoraMs !== undefined && Number.isFinite(agoraMs)) this.expirar(agoraMs);
    const l = this.amostras.get(vaga) ?? [];
    const perdidas = this.perdas.get(vaga) ?? 0;
    if (!l.length) {
      const esperando = [...this.pendentes.values()].some(p => p.vaga === vaga);
      if (!perdidas && !esperando) return null;
      return { vaga, estado: perdidas ? "sem-resposta" : "aguardando", ultimaMs: null, mediaMs: null, p95Ms: null, amostras: 0, perdidas };
    }
    const ordem = [...l].sort((a, b) => a - b);
    return {
      vaga, estado: (this.seguidas.get(vaga) ?? 0) > 0 ? "sem-resposta" : "ok", ultimaMs: l[l.length - 1], mediaMs: Math.round(l.reduce((a, b) => a + b, 0) / l.length),
      p95Ms: ordem[Math.min(ordem.length - 1, Math.floor(ordem.length * 0.95))], amostras: l.length, perdidas,
    };
  }

  /** Vagas acima do limite pela média recente, para o aviso da sala. */
  acimaDoLimite(limiteMs = LIMITE_AVISO_MS): number[] {
    return [...this.amostras.keys()].filter(v => (this.leitura(v)?.mediaMs ?? 0) > limiteMs).sort((a, b) => a - b);
  }

  /** Vagas que pararam de responder: pedidos venceram e não há amostra. */
  semResposta(agoraMs: number): number[] {
    this.expirar(agoraMs);
    return [...this.perdas.keys()].filter(v => this.leitura(v)?.estado === "sem-resposta").sort((a, b) => a - b);
  }

  esquecer(vaga: number) { this.amostras.delete(vaga); this.perdas.delete(vaga); this.seguidas.delete(vaga); this.ultimoEco.delete(vaga); for (const [s, p] of this.pendentes) if (p.vaga === vaga) this.pendentes.delete(s); }
}

/** Linha do perfil da pausa, curta para o celular. */
export function textoLatencia(l: Leitura, nome: string): string {
  if (l.estado === "sem-resposta") return `${nome}: sem resposta · ${l.perdidas} perdida${l.perdidas > 1 ? "s" : ""}`;
  if (l.mediaMs === null) return `${nome}: medindo`;
  return `${nome}: ${l.mediaMs} ms (p95 ${l.p95Ms === null ? "—" : Math.round(l.p95Ms)})${l.perdidas ? ` · ${l.perdidas} perdida${l.perdidas > 1 ? "s" : ""}` : ""}${l.mediaMs > LIMITE_AVISO_MS ? " · atraso alto" : ""}`;
}
