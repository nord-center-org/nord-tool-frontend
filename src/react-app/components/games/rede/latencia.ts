/**
 * Diagnóstico de latência, etapa 30 do plano NordGames: ida e volta por vaga, com média, p95 e o aviso da sala
 * acima de 50 ms. Só mede: quem manda e devolve o eco é o canal da vaga (Espelho por WebRTC ou a sala por
 * WebSocket), que liga isto na etapa 29 (canal direto). Hoje o ClienteSala só manda um ping de manutenção a cada
 * 20 s, sem medir.
 */
export const LIMITE_AVISO_MS = 50;
const JANELA = 30;

export interface Eco { t: "lat"; seq: number; em: number }
export interface Leitura { vaga: number; ultimaMs: number; mediaMs: number; p95Ms: number; amostras: number; perdidas: number }

export class MedidorLatencia {
  private seq = 0;
  private readonly pendentes = new Map<number, { vaga: number; em: number }>();
  private readonly amostras = new Map<number, number[]>();
  private readonly perdas = new Map<number, number>();
  private readonly prazoMs: number;
  constructor(prazoMs = 2000) { this.prazoMs = prazoMs; }

  /** Mensagem a mandar pela vaga. O outro lado devolve o mesmo {@code seq}. */
  criar(vaga: number, agoraMs: number): Eco {
    this.expirar(agoraMs);
    const seq = ++this.seq;
    this.pendentes.set(seq, { vaga, em: agoraMs });
    return { t: "lat", seq, em: agoraMs };
  }

  /** Eco recebido. Volta a ida e volta em ms, ou null se o eco é desconhecido, repetido ou chegou tarde. */
  receber(seq: number, agoraMs: number): number | null {
    const p = this.pendentes.get(seq);
    if (!p) return null;
    this.pendentes.delete(seq);
    const rtt = agoraMs - p.em;
    if (!(rtt >= 0) || rtt > this.prazoMs) { this.perder(p.vaga); return null; }
    const lista = this.amostras.get(p.vaga) ?? [];
    lista.push(rtt); if (lista.length > JANELA) lista.shift();
    this.amostras.set(p.vaga, lista);
    return rtt;
  }

  private perder(vaga: number) { this.perdas.set(vaga, (this.perdas.get(vaga) ?? 0) + 1); }
  private expirar(agoraMs: number) {
    for (const [seq, p] of this.pendentes) if (agoraMs - p.em > this.prazoMs) { this.pendentes.delete(seq); this.perder(p.vaga); }
  }

  leitura(vaga: number): Leitura | null {
    const l = this.amostras.get(vaga);
    if (!l?.length) return null;
    const ordem = [...l].sort((a, b) => a - b);
    return {
      vaga, ultimaMs: l[l.length - 1], mediaMs: Math.round(l.reduce((a, b) => a + b, 0) / l.length),
      p95Ms: ordem[Math.min(ordem.length - 1, Math.floor(ordem.length * 0.95))], amostras: l.length, perdidas: this.perdas.get(vaga) ?? 0,
    };
  }

  /** Vagas acima do limite pela média recente, para o aviso da sala. */
  acimaDoLimite(limiteMs = LIMITE_AVISO_MS): number[] {
    return [...this.amostras.keys()].filter(v => (this.leitura(v)?.mediaMs ?? 0) > limiteMs).sort((a, b) => a - b);
  }

  esquecer(vaga: number) { this.amostras.delete(vaga); this.perdas.delete(vaga); for (const [s, p] of this.pendentes) if (p.vaga === vaga) this.pendentes.delete(s); }
}

/** Linha do perfil da pausa, curta para o celular. */
export function textoLatencia(l: Leitura, nome: string): string {
  return `${nome}: ${l.mediaMs} ms (p95 ${l.p95Ms})${l.perdidas ? ` · ${l.perdidas} perdida${l.perdidas > 1 ? "s" : ""}` : ""}${l.mediaMs > LIMITE_AVISO_MS ? " · atraso alto" : ""}`;
}
