/**
 * Rede de mentira para os testes do multiplayer, base do piloto de rede (etapa 49 do plano NordGames): atraso fixo
 * com variação, perda e entrega fora de ordem, com sorteio previsível pela semente. Os perfis seguem o plano: atraso
 * de 50, 100 e 200 ms e perda de 1% e 5%.
 *
 * Uso: {@code rede.enviar(agora, msg)} e, a cada passo, {@code rede.entregar(agora)} devolve o que chegou.
 */
export interface PerfilRede { atrasoMs: number; variacaoMs: number; perda: number }

export const PERFIS_REDE: Record<string, PerfilRede> = {
  boa: { atrasoMs: 50, variacaoMs: 10, perda: 0.01 },
  media: { atrasoMs: 100, variacaoMs: 30, perda: 0.01 },
  ruim: { atrasoMs: 200, variacaoMs: 60, perda: 0.05 },
};

/** Sorteio previsível (mulberry32): o mesmo teste dá o mesmo resultado em qualquer máquina. */
export function sorteador(semente: number): () => number {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class SimuladorRede<M> {
  private fila: { chega: number; ordem: number; msg: M }[] = [];
  private ordem = 0;
  enviadas = 0;
  perdidas = 0;
  private readonly perfil: PerfilRede;
  private readonly sortear: () => number;
  constructor(perfil: PerfilRede, semente = 1) { this.perfil = perfil; this.sortear = sorteador(semente); }

  enviar(agora: number, msg: M) {
    this.enviadas++;
    if (this.sortear() < this.perfil.perda) { this.perdidas++; return; }
    const variacao = (this.sortear() * 2 - 1) * this.perfil.variacaoMs;
    this.fila.push({ chega: agora + Math.max(0, this.perfil.atrasoMs + variacao), ordem: this.ordem++, msg });
  }

  /** O que chegou até agora, na ordem de chegada (que pode não ser a de envio). */
  entregar(agora: number): M[] {
    const prontas = this.fila.filter(f => f.chega <= agora).sort((a, b) => a.chega - b.chega || a.ordem - b.ordem);
    this.fila = this.fila.filter(f => f.chega > agora);
    return prontas.map(f => f.msg);
  }

  get emTransito(): number { return this.fila.length; }
}
