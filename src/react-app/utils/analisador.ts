/**
 * Regras puras do analisador de disco do Exe (SPEC-40 E024): o que o Exe devolve (src-tauri/src/analisador.rs) e o
 * mapa por tamanho. A tela fica em pages/FerramentaAnalisador.tsx. O analisador só lê: não apaga nem move nada.
 */
import type { Invocar } from "./appExe.ts";
import { lerRaizes, type RaizExplorador } from "./explorador.ts";

export interface BlocoAnalise { nome: string; caminho: string; pasta: boolean; tamanho: number; filhos: BlocoAnalise[] }
export interface ArquivoAnalise { nome: string; caminho: string; tamanho: number }
export interface Analise { raiz: BlocoAnalise; maiores: ArquivoAnalise[]; itens: number; semAcesso: number; cortada: boolean }
export interface Retangulo { x: number; y: number; largura: number; altura: number; bloco: BlocoAnalise }

export const lerRaizesAnalisador: (v: unknown) => RaizExplorador[] = lerRaizes;

const numero = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null);

function lerBloco(v: unknown, fundo = 0): BlocoAnalise | null {
  const b = v as BlocoAnalise | null;
  const tamanho = numero(b?.tamanho);
  if (!b || typeof b.nome !== "string" || typeof b.caminho !== "string" || typeof b.pasta !== "boolean" || tamanho === null || fundo > 8) return null;
  const filhos = Array.isArray(b.filhos) ? b.filhos.map(f => lerBloco(f, fundo + 1)).filter((f): f is BlocoAnalise => f !== null) : [];
  return { nome: b.nome, caminho: b.caminho, pasta: b.pasta, tamanho, filhos };
}

/** A análise que veio do Exe, ou null se a resposta não tem o formato esperado. */
export function lerAnalise(v: unknown): Analise | null {
  const a = v as { raiz?: unknown; maiores?: unknown; itens?: unknown; sem_acesso?: unknown; cortada?: unknown } | null;
  const raiz = lerBloco(a?.raiz);
  if (!a || !raiz) return null;
  const maiores = Array.isArray(a.maiores)
    ? a.maiores.filter((m): m is ArquivoAnalise => typeof m?.nome === "string" && typeof m?.caminho === "string" && numero(m?.tamanho) !== null)
    : [];
  return { raiz, maiores, itens: numero(a.itens) ?? 0, semAcesso: numero(a.sem_acesso) ?? 0, cortada: a.cortada === true };
}

/**
 * Mapa por tamanho: cada bloco ganha uma área proporcional ao tamanho. Divide a lista em duas metades de tamanho
 * parecido e corta o retângulo no lado mais comprido, de novo em cada metade, o que deixa os blocos perto de quadrados.
 */
export function mapa(blocos: BlocoAnalise[], x: number, y: number, largura: number, altura: number): Retangulo[] {
  const itens = blocos.filter(b => b.tamanho > 0);
  const total = itens.reduce((s, b) => s + b.tamanho, 0);
  if (itens.length === 0 || largura <= 0 || altura <= 0) return [];
  if (itens.length === 1) return [{ x, y, largura, altura, bloco: itens[0] }];
  let k = 1;
  let soma = itens[0].tamanho;
  while (k < itens.length - 1 && soma + itens[k].tamanho <= total / 2) soma += itens[k++].tamanho;
  const fatia = soma / total;
  const [a, b] = [itens.slice(0, k), itens.slice(k)];
  if (largura >= altura) {
    const l = largura * fatia;
    return [...mapa(a, x, y, l, altura), ...mapa(b, x + l, y, largura - l, altura)];
  }
  const h = altura * fatia;
  return [...mapa(a, x, y, largura, h), ...mapa(b, x, y + h, largura, altura - h)];
}

/** A trilha até a pasta aberta no mapa (os caminhos vêm do próprio Exe); vazia se o caminho não está na árvore. */
export function trilhaAte(raiz: BlocoAnalise, caminho: string): BlocoAnalise[] {
  if (raiz.caminho === caminho) return [raiz];
  for (const f of raiz.filhos) {
    if (!f.pasta) continue;
    const t = trilhaAte(f, caminho);
    if (t.length) return [raiz, ...t];
  }
  return [];
}

/** Quanto do total o bloco ocupa, em porcentagem com uma casa. */
export function fatiaDe(parte: number, total: number): string {
  if (total <= 0) return "0%";
  return `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format((parte / total) * 100)}%`;
}

/** O que a tela mostra de uma análise; só o controle da montagem atual muda isso. */
export interface EstadoAnalise { rodando: boolean; analise: Analise | null; erro: string | null }

// Número do pedido: base sorteada (não repete depois de recarregar a tela) e contador do módulo (não repete entre
// montagens). Fica abaixo de 2^53, então chega inteiro ao Rust.
const BASE_PEDIDO = Math.floor(Math.random() * 2 ** 31) * 2 ** 21;
let contadorPedido = 0;
export function novoPedido(): number {
  contadorPedido = (contadorPedido + 1) % 2 ** 21;
  return BASE_PEDIDO + contadorPedido;
}

/**
 * Ciclo de vida das análises de uma montagem da tela: trava síncrona (um clique rápido não pede duas), Parar só do
 * pedido ativo, e `descartar` ao sair da tela para a análise ativa e ignora tudo o que chegar depois. A resposta de
 * um pedido que não é o ativo nunca muda o estado, nem `rodando`.
 */
export function controleAnalise(invocar: Invocar, avisar: (e: EstadoAnalise) => void) {
  let ativo: number | null = null;
  let viva = true;
  return {
    async analisar(caminho: string) {
      if (!viva || ativo !== null || !caminho) return;
      const n = novoPedido();
      ativo = n;
      avisar({ rodando: true, analise: null, erro: null });
      let fim: EstadoAnalise;
      try {
        const a = lerAnalise(await invocar("analisador_analisar", { caminho, pedido: n }));
        fim = a ? { rodando: false, analise: a, erro: null } : { rodando: false, analise: null, erro: "A resposta do analisador veio num formato estranho." };
      } catch (e) {
        fim = { rodando: false, analise: null, erro: typeof e === "string" ? e : "Não deu para analisar a pasta." };
      }
      if (ativo !== n) return;
      ativo = null;
      if (viva) avisar(fim);
    },
    parar() {
      if (ativo !== null) void invocar("analisador_parar", { pedido: ativo }).catch(() => undefined);
    },
    descartar() {
      viva = false;
      this.parar();
    },
  };
}
