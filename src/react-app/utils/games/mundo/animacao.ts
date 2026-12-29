/**
 * Etapa 19 do NordGames: personagens e animação procedural, sem depender de arquivo de animação.
 * - IK de dois ossos (coxa e canela, braço e antebraço) para pé e mão tocarem onde devem;
 * - ciclo de passada para andar e correr, com fase de apoio e de voo por pé;
 * - golpe em quatro tempos: antecipação, ação, impacto e recuperação;
 * - queda de morte que termina parada no chão.
 * Tudo é função do tempo: o mesmo instante dá a mesma pose, então replay e rede não divergem.
 */

export interface P2 { x: number; y: number }

/**
 * IK analítica de dois ossos no plano: dada a raiz, o alvo e os comprimentos, devolve a junta do meio (joelho ou
 * cotovelo) e a ponta. `dobra` 1 ou -1 escolhe para que lado a junta dobra. Fora do alcance, estica na direção.
 */
export function ikDoisOssos(raiz: P2, alvo: P2, a: number, b: number, dobra: 1 | -1 = 1): { meio: P2; ponta: P2 } {
  const dx = alvo.x - raiz.x, dy = alvo.y - raiz.y;
  const d = Math.max(1e-9, Math.min(a + b - 1e-9, Math.max(Math.abs(a - b) + 1e-9, Math.hypot(dx, dy))));
  const base = Math.atan2(dy, dx);
  const cosA = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)));
  const ang = base + dobra * Math.acos(cosA);
  const meio = { x: raiz.x + a * Math.cos(ang), y: raiz.y + a * Math.sin(ang) };
  const dir = Math.atan2(alvo.y - meio.y, alvo.x - meio.x);
  const alcancavel = Math.hypot(dx, dy) <= a + b && Math.hypot(dx, dy) >= Math.abs(a - b);
  const ponta = alcancavel ? { ...alvo } : { x: meio.x + b * Math.cos(dir), y: meio.y + b * Math.sin(dir) };
  return { meio, ponta };
}

export type Marcha = "andar" | "correr";

export const MARCHAS: Readonly<Record<Marcha, { ciclo: number; apoio: number; passo: number; altura: number }>> = {
  // ciclo em segundos; apoio = fração do ciclo com o pé no chão; passo e altura do pé em metros.
  andar: { ciclo: 1.05, apoio: 0.62, passo: 0.7, altura: 0.12 },
  correr: { ciclo: 0.68, apoio: 0.36, passo: 1.3, altura: 0.28 },
};

/**
 * Ciclo que faz o pé de apoio andar para trás exatamente na velocidade do corpo, para o pé não deslizar no chão:
 * no apoio o pé percorre `passo` em `apoio * ciclo` segundos, então ciclo = passo / (apoio * velocidade).
 */
export function cicloParaVelocidade(marcha: Marcha, velocidade: number): number {
  const m = MARCHAS[marcha];
  if (!Number.isFinite(velocidade) || velocidade <= 0) return m.ciclo;
  return m.passo / (m.apoio * velocidade);
}

/**
 * Posição do pé (0 esquerdo, 1 direito) relativa ao quadril, no tempo t. `chao` recebe o x do pé relativo ao
 * quadril e dá a altura do terreno ali. Com `velocidade` (m/s do corpo), o ciclo segue a velocidade real; sem
 * ela, vale o ciclo padrão da marcha.
 */
export function pe(marcha: Marcha, t: number, lado: 0 | 1, chao: (x: number) => number = () => 0, velocidade?: number): { x: number; y: number; apoiado: boolean } {
  const m = MARCHAS[marcha];
  const ciclo = velocidade === undefined ? m.ciclo : cicloParaVelocidade(marcha, velocidade);
  const fase = (((t / ciclo) + lado * 0.5) % 1 + 1) % 1;
  if (fase < m.apoio) {
    // Apoio: o pé fica parado no chão enquanto o corpo passa por cima (vai de +passo/2 a -passo/2).
    const x = m.passo / 2 - (fase / m.apoio) * m.passo;
    return { x, y: chao(x), apoiado: true };
  }
  // Voo: volta para a frente num arco suave.
  const f = (fase - m.apoio) / (1 - m.apoio);
  const x = -m.passo / 2 + f * m.passo;
  return { x, y: chao(x) + Math.sin(f * Math.PI) * m.altura, apoiado: false };
}

export type TempoGolpe = "antecipacao" | "acao" | "impacto" | "recuperacao" | "fim";

/** Duração de cada tempo do golpe em segundos. A antecipação curta deixa o golpe legível sem atrasar o comando. */
export const GOLPE = { antecipacao: 0.12, acao: 0.08, impacto: 0.06, recuperacao: 0.22 } as const;

/** Em que tempo está o golpe e o avanço do braço de 0 (recolhido) a 1 (esticado). */
export function golpe(t: number): { tempo: TempoGolpe; avanco: number } {
  const { antecipacao: a, acao: c, impacto: i, recuperacao: r } = GOLPE;
  if (t < 0) return { tempo: "antecipacao", avanco: 0 };
  // Antecipação recua um pouco (avanço negativo), ação vai rápido até o fim, impacto segura, recuperação volta.
  if (t < a) return { tempo: "antecipacao", avanco: -0.25 * Math.sin((t / a) * Math.PI / 2) };
  if (t < a + c) { const f = (t - a) / c; return { tempo: "acao", avanco: -0.25 + 1.25 * (1 - (1 - f) ** 3) }; }
  if (t < a + c + i) return { tempo: "impacto", avanco: 1 };
  if (t < a + c + i + r) { const f = (t - a - c - i) / r; return { tempo: "recuperacao", avanco: 1 - f * f * (3 - 2 * f) }; }
  return { tempo: "fim", avanco: 0 };
}

/**
 * Janela visual do impacto (a pose segura esticada, o brilho aparece). Serve só para desenhar: dura 60 ms, então
 * um tick pode cair dentro dela várias vezes ou pular por cima. Para dano, use `cruzouImpacto` com `RegistroAcertos`.
 */
export function golpeAcerta(t: number): boolean {
  return golpe(t).tempo === "impacto";
}

/** Instante do golpe em que o dano acontece: o começo do impacto. */
export const INICIO_IMPACTO = GOLPE.antecipacao + GOLPE.acao;

/**
 * Evento único de dano: verdadeiro só no tick em que o relógio do golpe passa pelo começo do impacto, qualquer que
 * seja o tamanho do passo. Assim um salto de 0,19 para 0,27 s não perde o impacto, e 4 ticks dentro da janela não
 * aplicam dano 4 vezes.
 */
export function cruzouImpacto(anterior: number, atual: number): boolean {
  if (!Number.isFinite(anterior) || !Number.isFinite(atual)) return false;
  return anterior < INICIO_IMPACTO && atual >= INICIO_IMPACTO;
}

/**
 * Guarda quais ataques já acertaram quais alvos, para o mesmo golpe nunca dar dano duas vezes no mesmo alvo
 * (replay, rede repetindo o pacote, dois quadros no mesmo tick). Guarda no máximo `limite` pares; os mais antigos saem.
 */
export class RegistroAcertos {
  private vistos = new Set<string>();
  private readonly limite: number;

  constructor(limite = 512) { this.limite = limite; }

  /** Verdadeiro na primeira vez para o par ataque e alvo; falso nas seguintes. */
  aplicar(idAtaque: string, alvo: string): boolean {
    const chave = `${idAtaque}|${alvo}`;
    if (this.vistos.has(chave)) return false;
    this.vistos.add(chave);
    if (this.vistos.size > this.limite) this.vistos.delete(this.vistos.values().next().value as string);
    return true;
  }
}

/** Queda de morte: o corpo gira até deitar e quica uma vez antes de parar. Devolve o ângulo em graus e a altura. */
export function queda(t: number, duracao = 0.9): { angulo: number; altura: number; parado: boolean } {
  if (t >= duracao) return { angulo: 90, altura: 0, parado: true };
  const f = Math.max(0, t / duracao);
  const angulo = 90 * Math.min(1, f * f * 1.6);
  const quique = f > 0.62 ? Math.sin(((f - 0.62) / 0.38) * Math.PI) * 0.08 : 0;
  return { angulo, altura: quique, parado: false };
}
