/**
 * Comandos do celular pelo canal direto, etapa 29 do plano NordGames. O canal do Espelho não reenvia nem ordena, então
 * cada pacote leva o estado inteiro do controle (o último coalescido), um número de sequência e quantas vezes cada
 * botão já foi apertado. A tela descarta o pacote velho ou repetido e, se um aperto rápido caiu no meio de dois
 * pacotes perdidos, recria o aperto para o trinco de {@code EntradasRemotas} contar uma vez.
 *
 * Cada pacote leva também a geração do canal ({@code g}), combinada na abertura do canal direto. A tela só aceita a
 * geração corrente, e a geração só muda em {@code iniciar}, chamado quando o canal abre de novo. Assim um pacote
 * atrasado de uma sessão anterior nunca passa, por mais que a sequência dele pareça nova, e um celular recarregado
 * não fica preso atrás de uma sequência antiga.
 *
 * Comandos discretos (peça do dominó) continuam pela sala, que entrega com certeza.
 */
export type Botao = "a" | "b" | "p";
const BOTOES: readonly Botao[] = ["a", "b", "p"];
const DIRECOES = ["cima", "baixo", "esquerda", "direita"] as const;
/** Teto dos números do pacote: bem acima de uma partida, abaixo de qualquer estouro. */
const MAX_CONTADOR = 1_000_000_000;

export interface EstadoComando { x: (typeof DIRECOES)[number] | null; a: boolean; b: boolean; p: boolean; eixoX?: number; eixoY?: number }
export interface PacoteComando { k: "cmd"; g: number; s: number; e: EstadoComando; n: Record<Botao, number> }

/** Lado do celular. A geração vem da abertura do canal direto (a mesma que a tela recebe em {@code iniciar}). */
export class EmissorComandos {
  private seq = 0;
  private readonly toques: Record<Botao, number> = { a: 0, b: 0, p: 0 };
  private readonly antes: Record<Botao, boolean> = { a: false, b: false, p: false };
  private readonly geracao: number;
  constructor(geracao: number) { this.geracao = geracao; }

  pacote(estado: EstadoComando): PacoteComando {
    for (const k of BOTOES) { if (estado[k] && !this.antes[k]) this.toques[k]++; this.antes[k] = !!estado[k]; }
    return { k: "cmd", g: this.geracao, s: ++this.seq, e: estado, n: { ...this.toques } };
  }
}

const inteiro = (v: unknown, min: number) => Number.isSafeInteger(v) && (v as number) >= min && (v as number) <= MAX_CONTADOR;
const objeto = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const eixo = (v: unknown) => v === undefined || (typeof v === "number" && Number.isFinite(v) && v >= -1 && v <= 1);

/** Estado do controle: só as chaves conhecidas, botões booleanos, direção conhecida e eixos finitos em [-1, 1]. */
export function lerEstado(e: unknown): EstadoComando | null {
  if (!objeto(e)) return null;
  if (Object.keys(e).some(k => !["x", "a", "b", "p", "eixoX", "eixoY"].includes(k))) return null;
  if (!(e.x === null || (DIRECOES as readonly unknown[]).includes(e.x))) return null;
  if (!BOTOES.every(k => typeof e[k] === "boolean") || !eixo(e.eixoX) || !eixo(e.eixoY)) return null;
  const estado: EstadoComando = { x: e.x as EstadoComando["x"], a: e.a as boolean, b: e.b as boolean, p: e.p as boolean };
  if (e.eixoX !== undefined) estado.eixoX = e.eixoX as number;
  if (e.eixoY !== undefined) estado.eixoY = e.eixoY as number;
  return estado;
}

export function lerPacote(d: unknown): PacoteComando | null {
  if (!objeto(d) || d.k !== "cmd" || !inteiro(d.g, 0) || !inteiro(d.s, 1) || !objeto(d.n)) return null;
  const n = d.n;
  if (!BOTOES.every(k => inteiro(n[k], 0))) return null;
  const e = lerEstado(d.e);
  if (!e) return null;
  return { k: "cmd", g: d.g as number, s: d.s as number, e, n: { a: n.a as number, b: n.b as number, p: n.p as number } };
}

/** Lado da tela, um por vaga. Devolve as entradas para passar a {@code EntradasRemotas.receber}, em ordem. */
export class ReceptorComandos {
  private geracao: number | null = null;
  private ultimo = 0;
  private toques: Record<Botao, number> | null = null;

  /** Canal direto (re)aberto com esta geração. É a única troca de sessão aceita; antes dela nada passa. */
  iniciar(geracao: number) { this.geracao = geracao; this.ultimo = 0; this.toques = null; }

  receber(d: unknown): EstadoComando[] {
    const p = lerPacote(d);
    if (!p || this.geracao === null || p.g !== this.geracao) return [];
    // Dentro da geração a sequência só sobe: velho ou repetido é sempre descartado.
    if (p.s <= this.ultimo) return [];
    const antes = this.toques;
    // Contador de toques que desce não é do mesmo celular nesta geração.
    if (antes && BOTOES.some(k => p.n[k] < antes[k])) return [];
    this.ultimo = p.s;
    this.toques = p.n;
    if (!antes) return [p.e];
    // Mesmo que o contador pule vários números, recria no máximo um aperto por botão.
    const perdidos = BOTOES.filter(k => p.n[k] > antes[k] && !p.e[k]);
    if (!perdidos.length) return [p.e];
    const apertado: EstadoComando = { ...p.e };
    for (const k of perdidos) apertado[k] = true;
    return [apertado, p.e];
  }

  /** Vaga caiu ou trocou de aparelho: nada passa até o canal abrir de novo com {@code iniciar}. */
  reiniciar() { this.geracao = null; this.ultimo = 0; this.toques = null; }
}
