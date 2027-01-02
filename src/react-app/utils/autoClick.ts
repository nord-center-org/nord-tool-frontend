import { MARCA_APP_ANDROID } from "./appAndroid.ts";

/** Auto click do Apk (SPEC-40 E114, parte 1): o roteiro que a página monta e o serviço do app roda. */
export type TipoPasso = "toque" | "deslizar" | "espera" | "imagem";
/** Parte 4: procurar uma imagem na tela (recorte de um print deste celular, em base64 sem o prefixo data:). */
export type Imagem = { modelo: string; semelhanca: number; limiteMs: number; seAchar: "tocar" | "seguir"; seNaoAchar: "seguir" | "parar" };
/** Posições em porcentagem da tela (0 = esquerda ou topo, 100 = direita ou base); ms é a duração do gesto ou da espera. */
export type Passo = { tipo: TipoPasso; x: number; y: number; x2: number; y2: number; ms: number; imagem?: Imagem };
export type Roteiro = {
  passos: Passo[];
  /** 0 repete até tocar em Parar. */
  repeticoes: number;
  intervaloMs: number;
  esperaInicialMs: number;
  variacaoPx: number;
  variacaoMs: number;
  parar: "topo" | "base";
};

export const MAX_PASSOS = 200;
export const MAX_IMAGENS = 20;
export const MAX_MODELO = 600_000;
export const imagemNova = (): Imagem => ({ modelo: "", semelhanca: 0.85, limiteMs: 10_000, seAchar: "tocar", seNaoAchar: "seguir" });
export const passoNovo = (tipo: TipoPasso = "toque"): Passo => ({
  tipo, x: 50, y: 50, x2: 50, y2: 20, ms: tipo === "espera" ? 1000 : tipo === "deslizar" ? 300 : 50, ...(tipo === "imagem" ? { imagem: imagemNova() } : {}),
});
export const ROTEIRO_PADRAO: Roteiro = { passos: [passoNovo()], repeticoes: 10, intervaloMs: 500, esperaInicialMs: 3000, variacaoPx: 0, variacaoMs: 0, parar: "topo" };

const inteiro = (v: number, min: number, max: number) => Number.isInteger(v) && v >= min && v <= max;

/** O que impede o roteiro de rodar, em uma frase; null quando está certo. Os limites são os mesmos que o app confere. */
export function problemaDoRoteiro(r: Roteiro): string | null {
  if (r.passos.length === 0) return "Acrescente pelo menos um toque ou um deslize.";
  if (r.passos.length > MAX_PASSOS) return `O roteiro pode ter até ${MAX_PASSOS} passos.`;
  if (!r.passos.some(p => p.tipo === "toque" || p.tipo === "deslizar" || (p.tipo === "imagem" && p.imagem?.seAchar === "tocar"))) return "Acrescente pelo menos um toque ou um deslize.";
  if (r.passos.filter(p => p.tipo === "imagem").length > MAX_IMAGENS) return `O roteiro pode ter até ${MAX_IMAGENS} imagens.`;
  for (const [i, p] of r.passos.entries()) {
    const n = i + 1;
    if (p.tipo === "imagem") {
      const im = p.imagem;
      if (!im?.modelo) return `Escolha a imagem do passo ${n}.`;
      if (im.modelo.length > MAX_MODELO) return `A imagem do passo ${n} é grande demais: recorte só o pedaço que o auto click vai procurar.`;
      if (!(im.semelhanca >= 0.5 && im.semelhanca <= 0.99)) return `A semelhança do passo ${n} vai de 50% a 99%.`;
      if (!inteiro(im.limiteMs, 250, 600_000)) return `O tempo de procura do passo ${n} vai de 0,25 a 600 segundos.`;
      if (!inteiro(p.ms, 1, 60_000)) return `A duração do toque do passo ${n} vai de 1 ms a 60 segundos.`;
      continue;
    }
    if (p.tipo === "espera") {
      if (!inteiro(p.ms, 1, 3_600_000)) return `A espera do passo ${n} vai de 1 ms a 1 hora.`;
      continue;
    }
    const pontos = p.tipo === "deslizar" ? [p.x, p.y, p.x2, p.y2] : [p.x, p.y];
    if (pontos.some(v => !(v >= 0 && v <= 100))) return `As posições do passo ${n} vão de 0% a 100% da tela.`;
    if (!inteiro(p.ms, 1, 60_000)) return `A duração do passo ${n} vai de 1 ms a 60 segundos.`;
  }
  if (!inteiro(r.repeticoes, 0, 100_000)) return "As repetições vão de 0 (sem fim) a 100000.";
  if (!inteiro(r.intervaloMs, 20, 600_000)) return "O intervalo entre passos vai de 20 ms a 10 minutos.";
  if (!inteiro(r.esperaInicialMs, 0, 60_000)) return "A espera antes de começar vai de 0 a 60 segundos.";
  if (!inteiro(r.variacaoPx, 0, 100)) return "A variação de posição vai de 0 a 100 pixels.";
  if (!inteiro(r.variacaoMs, 0, 5000)) return "A variação de tempo vai de 0 a 5000 ms.";
  return null;
}

/** O JSON que o app recebe, com as posições em fração da tela (0 a 1). */
export function roteiroParaApp(r: Roteiro): string {
  const f = (v: number) => Math.round(v * 100) / 10_000;
  return JSON.stringify({
    passos: r.passos.map(p => (p.tipo === "imagem" ? { tipo: p.tipo, ms: p.ms, ...p.imagem }
      : p.tipo === "espera" ? { tipo: p.tipo, ms: p.ms }
      : p.tipo === "toque" ? { tipo: p.tipo, x: f(p.x), y: f(p.y), ms: p.ms }
        : { tipo: p.tipo, x: f(p.x), y: f(p.y), x2: f(p.x2), y2: f(p.y2), ms: p.ms })),
    repeticoes: r.repeticoes, intervaloMs: r.intervaloMs, esperaInicialMs: r.esperaInicialMs,
    variacaoPx: r.variacaoPx, variacaoMs: r.variacaoMs, parar: r.parar,
  });
}

export function descreverPasso(p: Passo): string {
  if (p.tipo === "imagem") {
    const im = p.imagem ?? imagemNova();
    return `Procurar a imagem por até ${im.limiteMs / 1000} s; se achar, ${im.seAchar === "tocar" ? "tocar nela" : "seguir"}; se não, ${im.seNaoAchar === "parar" ? "parar" : "seguir"}`;
  }
  if (p.tipo === "espera") return `Esperar ${p.ms} ms`;
  if (p.tipo === "toque") return `Tocar em ${p.x}% da largura e ${p.y}% da altura`;
  return `Deslizar de ${p.x}%, ${p.y}% até ${p.x2}%, ${p.y2}%`;
}

export interface PonteAutoClick {
  autoClickLigado(): boolean;
  autoClickRodando(): boolean;
  autoClickAbrirAjustes(): void;
  autoClickIniciar(roteiro: string): boolean;
  autoClickParar(): void;
  /** Parte 3 (app 1.9.2.8+): marcar os pontos tocando na tela. */
  autoClickMarcar?(comTempos: boolean): boolean;
  autoClickPontos?(): string | null;
  /** Parte 4 (app 1.9.3.0+): o último aviso, como a captura de tela recusada. */
  autoClickAviso?(): string | null;
}

/** O app sabe procurar imagens na tela? (app 1.9.3.0 em diante) */
export const sabeImagem = (janela: unknown = janelaAtual()) => typeof ponte(janela)?.autoClickAviso === "function";
export const avisoDoApp = (janela: unknown = janelaAtual()) => ponte(janela)?.autoClickAviso?.() ?? null;

/** Lê o arquivo escolhido como base64 sem o prefixo data:, que é o que o app decodifica. */
export const base64DeDataUrl = (url: string) => (/^data:image\/(png|jpeg);base64,/.test(url) ? url.slice(url.indexOf(",") + 1) : "");

/** "fora": navegador ou Exe; "atualizar": app Android sem o auto click; "desligado": falta ligar nos Ajustes. */
export type SituacaoAutoClick = "fora" | "atualizar" | "desligado" | "pronto" | "rodando";

const janelaAtual = () => (typeof window === "undefined" ? undefined : window);
const ponte = (janela: unknown) => (janela as { NordAndroid?: Partial<PonteAutoClick> } | undefined)?.NordAndroid;

export function situacaoAutoClick(janela: unknown = janelaAtual()): SituacaoAutoClick {
  const p = ponte(janela);
  if (typeof p?.autoClickIniciar !== "function" || typeof p.autoClickLigado !== "function") {
    return (janela as { navigator?: { userAgent?: string } } | undefined)?.navigator?.userAgent?.includes(MARCA_APP_ANDROID) ? "atualizar" : "fora";
  }
  if (!p.autoClickLigado()) return "desligado";
  return p.autoClickRodando?.() ? "rodando" : "pronto";
}

export function iniciarAutoClick(r: Roteiro, janela: unknown = janelaAtual()): boolean {
  const p = ponte(janela);
  return problemaDoRoteiro(r) === null && typeof p?.autoClickIniciar === "function" && p.autoClickIniciar(roteiroParaApp(r));
}

export const pararAutoClick = (janela: unknown = janelaAtual()) => ponte(janela)?.autoClickParar?.();
export const abrirAjustesAutoClick = (janela: unknown = janelaAtual()) => ponte(janela)?.autoClickAbrirAjustes?.();

/** O app sabe marcar os pontos tocando na tela? (app 1.9.2.8 em diante) */
export const sabeMarcar = (janela: unknown = janelaAtual()) => typeof ponte(janela)?.autoClickMarcar === "function";

export const marcarNaTela = (comTempos: boolean, janela: unknown = janelaAtual()) => ponte(janela)?.autoClickMarcar?.(comTempos) === true;

const porcento = (v: unknown) => (typeof v === "number" && v >= 0 && v <= 1 ? Math.round(v * 10_000) / 100 : null);

/**
 * O que a última marcação trouxe, uma vez: os passos em porcentagem, "cancelado" ou null quando não há nada novo.
 * Passos que não fecham com os limites do roteiro ficam de fora.
 */
export function lerPontosMarcados(janela: unknown = janelaAtual()): Passo[] | "cancelado" | null {
  const bruto = ponte(janela)?.autoClickPontos?.();
  if (bruto == null) return null;
  if (bruto === "") return "cancelado";
  let lidos: unknown;
  try { lidos = (JSON.parse(bruto) as { passos?: unknown }).passos; } catch { return "cancelado"; }
  if (!Array.isArray(lidos)) return "cancelado";
  const passos: Passo[] = [];
  for (const l of lidos as Record<string, unknown>[]) {
    const ms = typeof l.ms === "number" ? Math.round(l.ms) : 0;
    if (l.tipo === "espera" && ms >= 1) { passos.push({ ...passoNovo("espera"), ms: Math.min(ms, 3_600_000) }); continue; }
    const x = porcento(l.x), y = porcento(l.y);
    if (x === null || y === null || ms < 1) continue;
    if (l.tipo === "toque") passos.push({ ...passoNovo("toque"), x, y, ms: Math.min(ms, 60_000) });
    else if (l.tipo === "deslizar") {
      const x2 = porcento(l.x2), y2 = porcento(l.y2);
      if (x2 !== null && y2 !== null) passos.push({ tipo: "deslizar", x, y, x2, y2, ms: Math.min(ms, 60_000) });
    }
  }
  return passos;
}

const CHAVE = "nordtool-autoclick-roteiro";

/** O último roteiro, guardado só neste aparelho. */
export function lerRoteiro(armazem: Pick<Storage, "getItem"> | undefined = globalThis.localStorage): Roteiro {
  try {
    const r = JSON.parse(armazem?.getItem(CHAVE) ?? "null") as Roteiro | null;
    if (r && Array.isArray(r.passos) && (r.parar === "topo" || r.parar === "base")) return { ...ROTEIRO_PADRAO, ...r };
  } catch { /* guardado antigo ou quebrado: volta ao padrão */ }
  return ROTEIRO_PADRAO;
}

export function guardarRoteiro(r: Roteiro, armazem: Pick<Storage, "setItem"> | undefined = globalThis.localStorage) {
  try { armazem?.setItem(CHAVE, JSON.stringify(r)); } catch { /* sem espaço: segue sem guardar */ }
}
