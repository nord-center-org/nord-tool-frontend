import * as T from "three";

/**
 * Rig de câmera dos jogos, etapa 22 do plano NordGames: seguir com suavidade, tremor por trauma, zoom de
 * chefão, FOV que abre com a velocidade e transição entre enquadramentos sem corte seco. Não lê entrada nem
 * mexe na lógica do jogo: recebe alvo, velocidade e eventos e só posiciona a câmera. Funciona com câmera
 * perspectiva (FOV e zoom) e ortográfica (só zoom).
 */
export interface OpcoesRig {
  /** Distância da câmera ao alvo, no espaço do mundo. */
  deslocamento?: T.Vector3Tuple;
  /** Meia-vida do seguir, em segundos: menor segue mais colado. */
  meiaVida?: number;
  /** Tremor máximo em unidades do mundo e em graus. */
  tremorMaximo?: number; tremorGrausMaximo?: number;
  /** FOV base e o máximo que a velocidade pode abrir (perspectiva). */
  fovBase?: number; fovExtra?: number; velocidadeFovMaxima?: number;
  /** Preferência "menos movimento": sem tremor e sem o FOV que abre com a velocidade. */
  menosMovimento?: boolean;
  /**
   * Colisão com o cenário: recebe o foco e a posição desejada e devolve a posição permitida (por exemplo, antes de
   * uma parede). Sem ela, a câmera vai onde o deslocamento manda.
   */
  colisao?: (foco: T.Vector3, desejada: T.Vector3) => T.Vector3;
}

/** dt de um quadro: não finito ou negativo vira 0, e um quadro nunca anda mais que 0,25 s (aba que voltou). */
const dtSeguro = (dt: number) => (Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.25) : 0);
const finito = (v: T.Vector3) => Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z);
const numero = (v: number | undefined, padrao: number) => (v !== undefined && Number.isFinite(v) ? v : padrao);

/** Suavização que não depende do fps: fração que anda em {@code dt} com a meia-vida dada. */
export function fatorSuave(dt: number, meiaVida: number): number {
  if (!Number.isFinite(dt) || dt <= 0) return 0;
  if (!(meiaVida > 0) || !Number.isFinite(meiaVida)) return 1;
  return 1 - Math.pow(0.5, dt / meiaVida);
}

/** Curva suave para transições (começa e termina sem tranco). */
export function suavizar(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
}

/** Ruído contínuo e determinístico em [-1, 1], para o tremor não depender de Math.random. */
export function ruido(t: number, semente: number): number {
  return (Math.sin(t * 12.9898 + semente * 78.233) * 0.5 + Math.sin(t * 31.4 + semente * 3.7) * 0.35 + Math.sin(t * 57.1 + semente) * 0.15);
}

export class RigCamera {
  readonly camera: T.PerspectiveCamera | T.OrthographicCamera;
  private readonly desloc: T.Vector3;
  private readonly meiaVida: number;
  private readonly tremorMax: number;
  private readonly tremorGraus: number;
  private readonly fovBase: number;
  private readonly fovExtra: number;
  private readonly velFovMax: number;
  private readonly foco = new T.Vector3();
  private readonly posicaoBase = new T.Vector3();
  private trauma = 0;
  private tempo = 0;
  private zoomAtual = 1;
  private zoomAlvo = 1;
  private zoomMeiaVida = 0.35;
  private fovAtual: number;
  private transicao: { de: T.Vector3; deFoco: T.Vector3; duracao: number; t: number } | null = null;
  private iniciado = false;
  private menosMovimento: boolean;
  private readonly colisao?: (foco: T.Vector3, desejada: T.Vector3) => T.Vector3;

  constructor(camera: T.PerspectiveCamera | T.OrthographicCamera, opcoes: OpcoesRig = {}) {
    this.camera = camera;
    this.desloc = new T.Vector3(...(opcoes.deslocamento ?? [0, 8, 10]));
    if (!finito(this.desloc)) this.desloc.set(0, 8, 10);
    this.meiaVida = Math.max(0, numero(opcoes.meiaVida, 0.12));
    this.tremorMax = Math.max(0, numero(opcoes.tremorMaximo, 0.35));
    this.tremorGraus = Math.max(0, numero(opcoes.tremorGrausMaximo, 2.5));
    this.fovBase = Math.min(150, Math.max(10, numero(opcoes.fovBase, camera instanceof T.PerspectiveCamera ? camera.fov : 50)));
    this.fovExtra = Math.max(0, numero(opcoes.fovExtra, 12));
    this.velFovMax = Math.max(1e-3, numero(opcoes.velocidadeFovMaxima, 30));
    this.fovAtual = this.fovBase;
    this.menosMovimento = opcoes.menosMovimento === true;
    this.colisao = opcoes.colisao;
  }

  /** Soma trauma (0 a 1): o tremor é o trauma ao quadrado e some sozinho em cerca de 1 s. */
  tremer(quanto: number) { if (Number.isFinite(quanto)) this.trauma = Math.min(1, this.trauma + Math.max(0, quanto)); }
  /** Zoom de chefão: {@code fator} acima de 1 aproxima, entre 0,4 e 3. Volte com {@code zoom(1)}. */
  zoom(fator: number, meiaVida = 0.35) {
    this.zoomAlvo = Math.min(3, Math.max(0.4, numero(fator, 1)));
    this.zoomMeiaVida = Math.max(0, numero(meiaVida, 0.35));
  }
  /** Liga ou desliga a preferência "menos movimento" na hora. */
  definirMenosMovimento(sim: boolean) { this.menosMovimento = sim; if (sim) this.trauma = 0; }
  /** Troca de enquadramento (cenário novo, corte de câmera): sai de onde está e chega suave, sem quadro preto. */
  transicionar(duracao = 0.8) {
    this.transicao = { de: this.camera.position.clone(), deFoco: this.foco.clone(), duracao: Math.max(0.01, numero(duracao, 0.8)), t: 0 };
  }
  get traumaAtual() { return this.trauma; }
  get emTransicao() { return this.transicao !== null; }

  /** Chame a cada quadro com o alvo, a velocidade dele e o dt em segundos. */
  atualizar(alvo: T.Vector3, velocidade: number, dt: number) {
    dt = dtSeguro(dt);
    this.tempo += dt;
    // Alvo com NaN ou infinito não entra: a câmera fica no último foco bom.
    if (finito(alvo)) {
      if (!this.iniciado) { this.foco.copy(alvo); this.iniciado = true; } else this.foco.lerp(alvo, fatorSuave(dt, this.meiaVida));
    }
    this.zoomAtual += (this.zoomAlvo - this.zoomAtual) * fatorSuave(dt, this.zoomMeiaVida);
    this.posicaoBase.copy(this.desloc).divideScalar(this.zoomAtual).add(this.foco);
    if (this.colisao) {
      const permitida = this.colisao(this.foco, this.posicaoBase.clone());
      if (permitida && finito(permitida)) this.posicaoBase.copy(permitida);
    }
    let foco = this.foco;
    if (this.transicao) {
      const tr = this.transicao;
      tr.t += dt;
      const k = suavizar(tr.t / tr.duracao);
      this.posicaoBase.lerpVectors(tr.de, this.posicaoBase, k);
      foco = tr.deFoco.clone().lerp(this.foco, k);
      if (tr.t >= tr.duracao) this.transicao = null;
    }
    const tremor = this.menosMovimento ? 0 : this.trauma * this.trauma;
    this.camera.position.set(
      this.posicaoBase.x + this.tremorMax * tremor * ruido(this.tempo, 1),
      this.posicaoBase.y + this.tremorMax * tremor * ruido(this.tempo, 2),
      this.posicaoBase.z + this.tremorMax * tremor * ruido(this.tempo, 3),
    );
    this.camera.lookAt(foco);
    this.camera.rotateZ(T.MathUtils.degToRad(this.tremorGraus * tremor * ruido(this.tempo, 4)));
    this.trauma = Math.max(0, this.trauma - dt * 1.1);
    if (this.camera instanceof T.PerspectiveCamera) {
      const extra = this.menosMovimento ? 0 : this.fovExtra * Math.min(1, Math.max(0, numero(velocidade, 0)) / this.velFovMax);
      const alvoFov = Math.min(150, this.fovBase + extra);
      this.fovAtual += (alvoFov - this.fovAtual) * fatorSuave(dt, 0.25);
      this.camera.fov = this.fovAtual;
    } else {
      this.camera.zoom = this.zoomAtual;
    }
    this.camera.updateProjectionMatrix();
  }
}
