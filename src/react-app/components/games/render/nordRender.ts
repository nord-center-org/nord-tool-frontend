import * as T from "three";

/**
 * NordRender, etapa 12 do plano NordGames: o renderizador comum dos jogos 3D.
 * Uma função monta o WebGLRenderer com as mesmas escolhas para todos: cor sRGB, tom ACES,
 * sombras suaves e resolução adaptativa (orçamento de pixels e, se o quadro pesar, escala dinâmica).
 * Os níveis de qualidade (etapa 13) e o pós-processamento (etapa 14) entram por cima destas opções.
 */
export interface OpcoesNordRender {
  /** Liga as sombras suaves (PCFSoftShadowMap). Padrão: sim. */
  sombras?: boolean;
  /** Exposição do tom ACES. Padrão: 1. */
  exposicao?: number;
  /** Teto de pixels do desenho (largura × altura × escala²). Padrão: 1,13 milhão, o mesmo do Wilddraw. */
  orcamentoPixels?: number;
  /** Teto da escala, além do devicePixelRatio. Padrão: 1,5. */
  escalaMaxima?: number;
  /** Piso da escala dinâmica. Padrão: 0,6. */
  escalaMinima?: number;
  /** Tempo de quadro desejado em ms; acima dele a escala desce. Padrão: 1000/60. */
  alvoQuadroMs?: number;
  /** Liga a escala dinâmica pelo tempo de quadro. Padrão: sim. */
  dinamica?: boolean;
  antialias?: boolean;
  alpha?: boolean;
  powerPreference?: WebGLPowerPreference;
  /** Para testes: cria o renderer sem WebGL de verdade. */
  fabrica?: (parametros: T.WebGLRendererParameters) => T.WebGLRenderer;
}

export interface NordRender {
  readonly renderer: T.WebGLRenderer;
  readonly tela: HTMLCanvasElement;
  /** Escala aplicada agora (pixel ratio). */
  escala(): number;
  /** Ajusta tamanho e escala; chame a cada quadro com o tamanho da caixa e o dt em ms. Volta true quando mudou. */
  ajustar(largura: number, altura: number, dtMs?: number): boolean;
  /** Desenha, se o contexto não foi perdido. Volta false quando não desenhou. */
  desenhar(cena: T.Scene, camera: T.Camera): boolean;
  /** Prepara uma luz direcional para sombras suaves, cobrindo um quadrado de lado {@code area}. */
  sombrear(luz: T.DirectionalLight, area: number, mapa?: number): void;
  contextoPerdido(): boolean;
  /** Troca orçamento, teto e sombras em tempo de jogo (etapa 13). Com a cena, recompila os materiais se as sombras mudaram. */
  definirPerfil(perfil: PerfilNordRender, cena?: T.Object3D): void;
  destruir(): void;
}

/** O que um nível de qualidade muda no renderizador. */
export interface PerfilNordRender { orcamentoPixels: number; escalaMaxima: number; sombras: boolean; mapaSombra: number }

/**
 * Escala pelo orçamento de pixels: nunca passa do dpr, do teto, do orçamento nem do lado máximo do buffer (4096, o
 * mínimo que o WebGL garante em celular). Não tem piso fixo: numa tela enorme a escala desce o que for preciso, até
 * 1 pixel de buffer por lado. O canvas mantém o tamanho na página e só o buffer encolhe, então a área do jogo nunca é
 * cortada; abaixo de 0,5 o jogo deve baixar o nível de qualidade. Entrada não finita usa o padrão. Pura.
 */
export function escalaPorOrcamento(largura: number, altura: number, dpr: number, orcamento = 1_130_000, teto = 1.5, ladoMax = 4096): number {
  if (!(largura > 0 && altura > 0 && largura < Infinity && altura < Infinity)) return 1;
  const ok = (v: number, padrao: number) => (v > 0 && v < Infinity ? v : padrao);
  const porPixels = Math.sqrt(ok(orcamento, 1_130_000) / (largura * altura)), porLado = ok(ladoMax, 4096) / Math.max(largura, altura);
  return Math.max(1 / Math.min(largura, altura), Math.min(ok(teto, 1.5), ok(dpr, 1), porPixels, porLado));
}

/**
 * Escala dinâmica: média móvel do tempo de quadro. Passou 15% do alvo por meio segundo, desce um passo;
 * ficou abaixo de 70% por dois segundos, sobe um passo. Os passos são de 0,1 para não piscar.
 */
export class ControleEscala {
  private media: number;
  private acima = 0;
  private abaixo = 0;
  private readonly alvoMs: number;
  private readonly piso: number;
  fator = 1;
  constructor(alvoMs: number, piso: number) { this.alvoMs = alvoMs; this.piso = piso; this.media = alvoMs; }
  registrar(dtMs: number): boolean {
    if (!(dtMs > 0) || dtMs > 250) return false;
    this.media += (dtMs - this.media) * 0.1;
    if (this.media > this.alvoMs * 1.15) { this.acima += dtMs; this.abaixo = 0; } else if (this.media < this.alvoMs * 0.7) { this.abaixo += dtMs; this.acima = 0; } else { this.acima = 0; this.abaixo = 0; }
    if (this.acima >= 500 && this.fator > this.piso) { this.fator = Math.max(this.piso, +(this.fator - 0.1).toFixed(2)); this.acima = 0; return true; }
    if (this.abaixo >= 2000 && this.fator < 1) { this.fator = Math.min(1, +(this.fator + 0.1).toFixed(2)); this.abaixo = 0; return true; }
    return false;
  }
}

/** Aplica as escolhas comuns num renderer já criado. Exportada para os testes e para quem já tem o renderer. */
export function configurarRenderer(gl: T.WebGLRenderer, sombras = true, exposicao = 1) {
  gl.outputColorSpace = T.SRGBColorSpace;
  gl.toneMapping = T.ACESFilmicToneMapping;
  gl.toneMappingExposure = exposicao;
  gl.shadowMap.enabled = sombras;
  gl.shadowMap.type = T.PCFSoftShadowMap;
}

/** Cria o renderizador comum. Volta null quando o aparelho não tem WebGL, para o jogo cair no desenho 2D. */
export function criarNordRender(opcoes: OpcoesNordRender = {}): NordRender | null {
  let { sombras = true, orcamentoPixels = 1_130_000, escalaMaxima = 1.5 } = opcoes;
  let mapaPadrao = 1024;
  const { exposicao = 1, escalaMinima = 0.6,
    alvoQuadroMs = 1000 / 60, dinamica = true, antialias = true, alpha = false, powerPreference = "high-performance" } = opcoes;
  let gl: T.WebGLRenderer;
  try { gl = (opcoes.fabrica ?? (p => new T.WebGLRenderer(p)))({ antialias, alpha, powerPreference }); } catch { return null; }
  configurarRenderer(gl, sombras, exposicao);
  const tela = gl.domElement;
  const controle = new ControleEscala(alvoQuadroMs, escalaMinima);
  let perdido = false, morto = false, w0 = 0, h0 = 0, q0 = 0;
  const perdeu = (e: Event) => { e.preventDefault(); perdido = true; };
  const voltou = () => { perdido = false; q0 = 0; };
  tela.addEventListener("webglcontextlost", perdeu);
  tela.addEventListener("webglcontextrestored", voltou);
  return {
    renderer: gl, tela,
    escala: () => q0,
    ajustar(largura, altura, dtMs) {
      if (morto || largura < 1 || altura < 1) return false;
      if (dinamica && dtMs !== undefined) controle.registrar(dtMs);
      const dpr = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
      const q = +(escalaPorOrcamento(largura, altura, dpr, orcamentoPixels, escalaMaxima) * (dinamica ? controle.fator : 1)).toFixed(3);
      if (w0 === largura && h0 === altura && q0 === q) return false;
      w0 = largura; h0 = altura; q0 = q;
      gl.setPixelRatio(q); gl.setSize(largura, altura, false);
      return true;
    },
    desenhar(cena, camera) {
      if (morto || perdido) return false;
      try { gl.render(cena, camera); return true; } catch { return false; }
    },
    sombrear(luz, area, mapa = mapaPadrao) {
      luz.castShadow = sombras;
      luz.shadow.mapSize.set(mapa, mapa);
      const c = luz.shadow.camera, m = area / 2;
      c.left = -m; c.right = m; c.top = m; c.bottom = -m; c.near = 0.5; c.far = area * 3;
      c.updateProjectionMatrix();
      luz.shadow.bias = -0.0005; luz.shadow.normalBias = 0.02; luz.shadow.radius = 3;
    },
    contextoPerdido: () => perdido,
    definirPerfil(perfil, cena) {
      const mudouSombra = perfil.sombras !== sombras;
      orcamentoPixels = perfil.orcamentoPixels; escalaMaxima = perfil.escalaMaxima; sombras = perfil.sombras; mapaPadrao = perfil.mapaSombra;
      gl.shadowMap.enabled = sombras; q0 = 0;
      cena?.traverse(o => {
        if (o instanceof T.DirectionalLight || o instanceof T.SpotLight) {
          if (o.userData.nordSombra === undefined) o.userData.nordSombra = o.castShadow;
          o.castShadow = sombras && o.userData.nordSombra === true;
          if (o.shadow.mapSize.x !== mapaPadrao) { o.shadow.mapSize.set(mapaPadrao, mapaPadrao); o.shadow.map?.dispose(); o.shadow.map = null; }
        }
        if (mudouSombra && o instanceof T.Mesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.needsUpdate = true; });
      });
    },
    destruir() {
      if (morto) return;
      morto = true;
      tela.removeEventListener("webglcontextlost", perdeu);
      tela.removeEventListener("webglcontextrestored", voltou);
      gl.dispose();
      tela.remove();
    },
  };
}
