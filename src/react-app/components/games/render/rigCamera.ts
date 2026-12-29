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
}

/** Suavização que não depende do fps: fração que anda em {@code dt} com a meia-vida dada. */
export function fatorSuave(dt: number, meiaVida: number): number {
  if (meiaVida <= 0) return 1;
  return 1 - Math.pow(0.5, Math.max(0, dt) / meiaVida);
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

  constructor(camera: T.PerspectiveCamera | T.OrthographicCamera, opcoes: OpcoesRig = {}) {
    this.camera = camera;
    this.desloc = new T.Vector3(...(opcoes.deslocamento ?? [0, 8, 10]));
    this.meiaVida = opcoes.meiaVida ?? 0.12;
    this.tremorMax = opcoes.tremorMaximo ?? 0.35;
    this.tremorGraus = opcoes.tremorGrausMaximo ?? 2.5;
    this.fovBase = opcoes.fovBase ?? (camera instanceof T.PerspectiveCamera ? camera.fov : 50);
    this.fovExtra = opcoes.fovExtra ?? 12;
    this.velFovMax = opcoes.velocidadeFovMaxima ?? 30;
    this.fovAtual = this.fovBase;
  }

  /** Soma trauma (0 a 1): o tremor é o trauma ao quadrado e some sozinho em cerca de 1 s. */
  tremer(quanto: number) { this.trauma = Math.min(1, this.trauma + Math.max(0, quanto)); }
  /** Zoom de chefão: {@code fator} acima de 1 aproxima. Volte com {@code zoom(1)}. */
  zoom(fator: number, meiaVida = 0.35) { this.zoomAlvo = Math.min(3, Math.max(0.4, fator)); this.zoomMeiaVida = meiaVida; }
  /** Troca de enquadramento (cenário novo, corte de câmera): sai de onde está e chega suave, sem quadro preto. */
  transicionar(duracao = 0.8) {
    this.transicao = { de: this.camera.position.clone(), deFoco: this.foco.clone(), duracao: Math.max(0.01, duracao), t: 0 };
  }
  get traumaAtual() { return this.trauma; }
  get emTransicao() { return this.transicao !== null; }

  /** Chame a cada quadro com o alvo, a velocidade dele e o dt em segundos. */
  atualizar(alvo: T.Vector3, velocidade: number, dt: number) {
    this.tempo += dt;
    if (!this.iniciado) { this.foco.copy(alvo); this.iniciado = true; } else this.foco.lerp(alvo, fatorSuave(dt, this.meiaVida));
    this.zoomAtual += (this.zoomAlvo - this.zoomAtual) * fatorSuave(dt, this.zoomMeiaVida);
    this.posicaoBase.copy(this.desloc).divideScalar(this.zoomAtual).add(this.foco);
    let foco = this.foco;
    if (this.transicao) {
      const tr = this.transicao;
      tr.t += dt;
      const k = suavizar(tr.t / tr.duracao);
      this.posicaoBase.lerpVectors(tr.de, this.posicaoBase, k);
      foco = tr.deFoco.clone().lerp(this.foco, k);
      if (tr.t >= tr.duracao) this.transicao = null;
    }
    const tremor = this.trauma * this.trauma;
    this.camera.position.set(
      this.posicaoBase.x + this.tremorMax * tremor * ruido(this.tempo, 1),
      this.posicaoBase.y + this.tremorMax * tremor * ruido(this.tempo, 2),
      this.posicaoBase.z + this.tremorMax * tremor * ruido(this.tempo, 3),
    );
    this.camera.lookAt(foco);
    this.camera.rotateZ(T.MathUtils.degToRad(this.tremorGraus * tremor * ruido(this.tempo, 4)));
    this.trauma = Math.max(0, this.trauma - dt * 1.1);
    if (this.camera instanceof T.PerspectiveCamera) {
      const alvoFov = this.fovBase + this.fovExtra * Math.min(1, Math.max(0, velocidade) / this.velFovMax);
      this.fovAtual += (alvoFov - this.fovAtual) * fatorSuave(dt, 0.25);
      this.camera.fov = this.fovAtual;
    } else {
      this.camera.zoom = this.zoomAtual;
    }
    this.camera.updateProjectionMatrix();
  }
}
