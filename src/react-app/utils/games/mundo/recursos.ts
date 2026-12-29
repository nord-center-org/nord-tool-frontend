/**
 * Etapa 26 do NordGames: kit empacotado com reserva, carga sob demanda e limpeza de recursos.
 * Um gerente por cena guarda o que foi carregado (textura, malha, som), com o peso de cada um:
 * - carrega só quando alguém pede, e dois pedidos iguais ao mesmo tempo viram uma carga só;
 * - se a carga falhar, usa a reserva do recurso (versão leve), e se nem ela existir, avisa sem travar a cena;
 * - fica dentro do orçamento de memória do nível, liberando primeiro o que foi usado há mais tempo e está solto;
 * - ao sair da cena, libera tudo de uma vez.
 * Não depende do three.js: qualquer coisa com `dispose()` serve.
 */

export type NivelQualidade = 0 | 1 | 2 | 3;

/** Orçamento de memória dos recursos da cena, em MB, por nível. */
export const ORCAMENTO_MB: Readonly<Record<NivelQualidade, number>> = { 0: 96, 1: 192, 2: 384, 3: 768 };

export interface Descartavel { dispose(): void }

export interface Pedido<T extends Descartavel> {
  carregar: () => Promise<T>;
  /** Versão leve usada se a carga principal falhar (por exemplo, textura procedural no lugar da imagem). */
  reserva?: () => Promise<T> | T;
  /** Peso estimado em bytes depois de carregado. */
  bytes: (r: T) => number;
}

interface Entrada { valor: Descartavel; bytes: number; uso: number; presos: number; reserva: boolean }

export class GerenteRecursos {
  private itens = new Map<string, Entrada>();
  private andamento = new Map<string, Promise<Descartavel>>();
  private relogio = 0;
  private limite: number;
  private encerrado = false;
  readonly falhas: string[] = [];

  constructor(nivel: NivelQualidade) { this.limite = ORCAMENTO_MB[nivel] * 1024 * 1024; }

  get bytesEmUso(): number { let t = 0; for (const e of this.itens.values()) t += e.bytes; return t; }
  get quantidade(): number { return this.itens.size; }
  tem(chave: string): boolean { return this.itens.has(chave); }
  usandoReserva(chave: string): boolean { return this.itens.get(chave)?.reserva ?? false; }

  mudarNivel(nivel: NivelQualidade): void { this.limite = ORCAMENTO_MB[nivel] * 1024 * 1024; this.caber(); }

  /** Pede o recurso e prende enquanto a cena usa. Chame `soltar` quando não precisar mais. */
  async pedir<T extends Descartavel>(chave: string, p: Pedido<T>): Promise<T | null> {
    if (this.encerrado) return null;
    const pronto = this.itens.get(chave);
    if (pronto) { pronto.uso = ++this.relogio; pronto.presos++; return pronto.valor as T; }
    let carga = this.andamento.get(chave) as Promise<T> | undefined;
    let reserva = false;
    if (!carga) {
      carga = p.carregar().catch(async erro => {
        if (!p.reserva) throw erro;
        reserva = true;
        return p.reserva();
      });
      this.andamento.set(chave, carga);
    }
    try {
      const valor = await carga;
      this.andamento.delete(chave);
      if (this.encerrado) { valor.dispose(); return null; }
      const ja = this.itens.get(chave);
      if (ja) { ja.uso = ++this.relogio; ja.presos++; return ja.valor as T; }
      this.itens.set(chave, { valor, bytes: Math.max(0, p.bytes(valor)), uso: ++this.relogio, presos: 1, reserva });
      this.caber();
      return valor;
    } catch {
      this.andamento.delete(chave);
      this.falhas.push(chave);
      return null;
    }
  }

  soltar(chave: string): void {
    const e = this.itens.get(chave);
    if (e && e.presos > 0) e.presos--;
    this.caber();
  }

  /** Libera os soltos mais antigos até caber no orçamento. Os presos ficam, mesmo passando do limite. */
  private caber(): void {
    if (this.bytesEmUso <= this.limite) return;
    const soltos = [...this.itens.entries()].filter(([, e]) => e.presos === 0).sort((a, b) => a[1].uso - b[1].uso);
    for (const [chave, e] of soltos) {
      if (this.bytesEmUso <= this.limite) break;
      e.valor.dispose();
      this.itens.delete(chave);
    }
  }

  /** Sai da cena: libera tudo e recusa pedidos novos; o que ainda estava carregando é liberado ao chegar. */
  encerrar(): void {
    this.encerrado = true;
    for (const e of this.itens.values()) e.valor.dispose();
    this.itens.clear();
  }
}
