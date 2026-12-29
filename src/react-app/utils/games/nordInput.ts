/**
 * Etapa 27 do NordGames: NordInput, uma entrada só para os quatro meios (teclado, controle, toque e celular).
 * Cada meio entrega uma leitura no formato comum; o misturador de cada vaga junta as leituras recentes numa
 * `Entrada` dos jogos. Assim o jogo não tem código específico de dispositivo: ele só lê a vaga.
 * - Botões: valem se qualquer meio recente da vaga estiver apertando.
 * - Eixos: valem os do meio que mexeu por último; a direção sai dos eixos quando o meio não manda direção.
 * - Um meio que parou de mandar some depois de `validadeMs`, para um celular que caiu não deixar botão preso.
 */
import type { Direcao, Entrada } from "./bombas.ts";

export type Meio = "teclado" | "controle" | "toque" | "celular";

export interface Leitura {
  meio: Meio;
  /** Instante em ms (relógio de quem recebe). */
  em: number;
  direcao?: Direcao | null;
  eixoX?: number;
  eixoY?: number;
  a?: boolean;
  b?: boolean;
  pausa?: boolean;
}

export interface EntradaVaga extends Entrada { pausa: boolean; meio: Meio | null }

/** Direção de quatro lados a partir dos eixos, com zona morta e uma folga para não tremer na diagonal. */
export function direcaoDeEixos(x: number, y: number, zonaMorta = 0.25, anterior: Direcao | null = null): Direcao | null {
  if (!Number.isFinite(x) || !Number.isFinite(y) || Math.hypot(x, y) < zonaMorta) return null;
  const horizontal: Direcao = x > 0 ? "direita" : "esquerda", vertical: Direcao = y > 0 ? "baixo" : "cima";
  // Perto da diagonal, mantém a direção que já estava, para o personagem não ficar trocando de lado.
  const folga = 0.15;
  if (Math.abs(Math.abs(x) - Math.abs(y)) < folga && (anterior === horizontal || anterior === vertical)) return anterior;
  return Math.abs(x) >= Math.abs(y) ? horizontal : vertical;
}

export class MisturadorEntradas {
  private ultimas = new Map<Meio, Leitura>();
  private meioDosEixos: Meio | null = null;
  private direcaoAnterior: Direcao | null = null;
  private pausaAnterior = false;
  private readonly validadeMs: number;

  constructor(validadeMs = 250) { this.validadeMs = validadeMs; }

  receber(l: Leitura): void {
    const antes = this.ultimas.get(l.meio);
    if (antes && l.em < antes.em) return; // leitura velha chegando atrasada
    this.ultimas.set(l.meio, l);
    const mexeu = (l.eixoX ?? 0) !== 0 || (l.eixoY ?? 0) !== 0 || (l.direcao ?? null) !== null;
    if (mexeu) this.meioDosEixos = l.meio;
  }

  /** Esquece um meio de vez (controle desconectado, celular saiu da vaga). */
  esquecer(meio: Meio): void {
    this.ultimas.delete(meio);
    if (this.meioDosEixos === meio) this.meioDosEixos = null;
  }

  /**
   * A entrada da vaga agora. `pausaApertada` só é verdadeira no quadro em que a pausa foi apertada, para um
   * Start segurado não abrir e fechar o menu sem parar.
   */
  ler(agora: number): EntradaVaga & { pausaApertada: boolean } {
    const vivas = [...this.ultimas.values()].filter(l => agora - l.em <= this.validadeMs);
    const a = vivas.some(l => !!l.a), b = vivas.some(l => !!l.b), pausa = vivas.some(l => !!l.pausa);
    const fonte = vivas.find(l => l.meio === this.meioDosEixos) ?? vivas.sort((p, q) => q.em - p.em)[0];
    const eixoX = fonte?.eixoX ?? 0, eixoY = fonte?.eixoY ?? 0;
    const direcao = fonte?.direcao !== undefined && fonte.direcao !== null ? fonte.direcao : direcaoDeEixos(eixoX, eixoY, 0.25, this.direcaoAnterior);
    this.direcaoAnterior = direcao;
    const pausaApertada = pausa && !this.pausaAnterior;
    this.pausaAnterior = pausa;
    const saida: EntradaVaga & { pausaApertada: boolean } = { direcao, a, b, pausa, pausaApertada, meio: fonte?.meio ?? null };
    if (eixoX || eixoY) { saida.eixoX = eixoX; saida.eixoY = eixoY; }
    return saida;
  }
}

/** Um misturador por vaga, criado na primeira leitura. */
export class NordInput {
  private vagas = new Map<number, MisturadorEntradas>();
  private readonly validadeMs: number;
  constructor(validadeMs = 250) { this.validadeMs = validadeMs; }

  receber(vaga: number, l: Leitura): void {
    let m = this.vagas.get(vaga);
    if (!m) { m = new MisturadorEntradas(this.validadeMs); this.vagas.set(vaga, m); }
    m.receber(l);
  }

  ler(vaga: number, agora: number): EntradaVaga & { pausaApertada: boolean } {
    return this.vagas.get(vaga)?.ler(agora) ?? { direcao: null, a: false, b: false, pausa: false, pausaApertada: false, meio: null };
  }

  esquecer(vaga: number, meio: Meio): void { this.vagas.get(vaga)?.esquecer(meio); }
}
