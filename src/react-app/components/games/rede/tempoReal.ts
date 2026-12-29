/**
 * Tempo real em rede, etapa 44 do plano NordGames: a base que o adaptador de corrida e FPS usa sobre o contrato de
 * sessão (infra, features/games/contrato-sessao.md).
 *
 * - {@link BufferInterpolacao}: quem não é o host desenha os outros um pouco no passado (100 ms por padrão), entre
 *   dois estados recebidos, e fica liso mesmo com pacote atrasado.
 * - {@link Predicao}: o próprio jogador se move na hora com a entrada local. Quando chega o estado do host, confirmado
 *   até um tick, refaz só as entradas que o host ainda não viu (reconciliação).
 *
 * Só regras puras. O jogo informa como misturar dois estados e como avançar um tick.
 */
export interface Amostra<E> { t: number; estado: E }

export class BufferInterpolacao<E> {
  private amostras: Amostra<E>[] = [];
  private readonly atrasoMs: number;
  private readonly misturar: (a: E, b: E, f: number) => E;
  constructor(misturar: (a: E, b: E, f: number) => E, atrasoMs = 100) { this.misturar = misturar; this.atrasoMs = atrasoMs; }

  /** Estado do host com a hora em que foi gerado no relógio dele (já convertida para o local). */
  receber(t: number, estado: E) {
    if (this.amostras.length && t <= this.amostras[this.amostras.length - 1].t) return; // velho ou repetido
    this.amostras.push({ t, estado });
    if (this.amostras.length > 64) this.amostras.shift();
  }

  /** O que desenhar agora. Sem amostras, null; antes da primeira ou depois da última, segura a ponta. */
  em(agora: number): E | null {
    const l = this.amostras;
    if (!l.length) return null;
    const alvo = agora - this.atrasoMs;
    if (alvo <= l[0].t) return l[0].estado;
    for (let i = l.length - 1; i > 0; i--) {
      if (l[i - 1].t <= alvo) {
        const a = l[i - 1], b = l[i];
        if (alvo >= b.t) return b.estado;
        // descarta o que já passou, guardando uma amostra para trás
        if (i - 1 > 0) this.amostras = l.slice(i - 1);
        return this.misturar(a.estado, b.estado, (alvo - a.t) / (b.t - a.t));
      }
    }
    return l[l.length - 1].estado;
  }
}

/** Mistura de número, para os estados mais simples (posição, ângulo sem volta). */
export const misturarNumero = (a: number, b: number, f: number) => a + (b - a) * f;

export class Predicao<E, I> {
  private pendentes: { tick: number; entrada: I }[] = [];
  private estado: E;
  private tick = 0;
  private readonly passo: (estado: E, entrada: I) => E;
  constructor(inicial: E, passo: (estado: E, entrada: I) => E) { this.estado = inicial; this.passo = passo; }

  /** Aplica a entrada local agora e devolve o tick que vai junto no pacote para o host. */
  aplicar(entrada: I): number {
    this.tick++;
    this.pendentes.push({ tick: this.tick, entrada });
    if (this.pendentes.length > 240) this.pendentes.shift();
    this.estado = this.passo(this.estado, entrada);
    return this.tick;
  }

  /**
   * Estado do host para este jogador, confirmado até {@code tickConfirmado}. Recomeça dele e refaz as entradas
   * posteriores. Devolve a distância do erro, se o jogo informar como medir, para suavizar a correção.
   */
  reconciliar(autoritativo: E, tickConfirmado: number, distancia?: (a: E, b: E) => number): number {
    const antes = this.estado;
    this.pendentes = this.pendentes.filter(p => p.tick > tickConfirmado);
    let e = autoritativo;
    for (const p of this.pendentes) e = this.passo(e, p.entrada);
    this.estado = e;
    return distancia ? distancia(antes, e) : 0;
  }

  get atual(): E { return this.estado; }
  get naoConfirmadas(): number { return this.pendentes.length; }
}
