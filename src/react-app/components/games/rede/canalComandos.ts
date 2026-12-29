/**
 * Comandos do celular pelo canal direto, etapa 29 do plano NordGames. O canal do Espelho não reenvia nem ordena, então
 * cada pacote leva o estado inteiro do controle (o último coalescido), um número de sequência e quantas vezes cada
 * botão já foi apertado. A tela descarta o pacote velho ou repetido e, se um aperto rápido caiu no meio de dois
 * pacotes perdidos, recria o aperto para o trinco de {@code EntradasRemotas} contar uma vez.
 *
 * Comandos discretos (peça do dominó) continuam pela sala, que entrega com certeza.
 */
export type Botao = "a" | "b" | "p";
const BOTOES: readonly Botao[] = ["a", "b", "p"];
type Estado = { [k: string]: unknown } & Partial<Record<Botao, boolean>>;
export interface PacoteComando { k: "cmd"; s: number; e: Estado; n: Record<Botao, number> }

/** Lado do celular. */
export class EmissorComandos {
  private seq = 0;
  private readonly toques: Record<Botao, number> = { a: 0, b: 0, p: 0 };
  private readonly antes: Record<Botao, boolean> = { a: false, b: false, p: false };

  pacote(estado: Estado): PacoteComando {
    for (const k of BOTOES) { if (estado[k] && !this.antes[k]) this.toques[k]++; this.antes[k] = !!estado[k]; }
    return { k: "cmd", s: ++this.seq, e: estado, n: { ...this.toques } };
  }
}

export function lerPacote(d: unknown): PacoteComando | null {
  if (!d || typeof d !== "object") return null;
  const o = d as Record<string, unknown>;
  const n = o.n as Record<string, unknown> | undefined;
  if (o.k !== "cmd" || !Number.isSafeInteger(o.s) || (o.s as number) < 1 || !o.e || typeof o.e !== "object" || !n || typeof n !== "object") return null;
  if (!BOTOES.every(k => Number.isSafeInteger(n[k]) && (n[k] as number) >= 0)) return null;
  return { k: "cmd", s: o.s as number, e: o.e as Estado, n: { a: n.a as number, b: n.b as number, p: n.p as number } };
}

/** Lado da tela, um por vaga. Devolve as entradas para passar a {@code EntradasRemotas.receber}, em ordem. */
export class ReceptorComandos {
  private ultimo = 0;
  private toques: Record<Botao, number> | null = null;

  receber(d: unknown): Estado[] {
    const p = lerPacote(d);
    if (!p) return [];
    // Celular recarregou: a sequência recomeça do 1. Qualquer número bem menor que o último é sessão nova.
    if (p.s <= this.ultimo && this.ultimo - p.s < 1000) return [];
    const novaSessao = p.s <= this.ultimo;
    this.ultimo = p.s;
    const antes = novaSessao ? null : this.toques;
    this.toques = p.n;
    if (!antes) return [p.e];
    const perdidos = BOTOES.filter(k => p.n[k] > antes[k] && !p.e[k]);
    if (!perdidos.length) return [p.e];
    const apertado: Estado = { ...p.e };
    for (const k of perdidos) apertado[k] = true;
    return [apertado, p.e];
  }

  /** Vaga caiu ou trocou de aparelho. */
  reiniciar() { this.ultimo = 0; this.toques = null; }
}
