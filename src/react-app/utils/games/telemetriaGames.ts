/**
 * Telemetria mínima dos games, etapa 306 do plano NordGames: três números por jogo (fps, tempo de carga e queda de
 * partida), só com o consentimento da pessoa e sem dado pessoal. O resumo não leva conta, nome, código de sala,
 * endereço nem identificador de aparelho: só o jogo, a versão, o tipo de tela e números agregados.
 *
 * O consentimento é por conta, separado e começa desligado: o "sim" da conta A no aparelho não liga nada para a
 * conta B. Cada "sim" ganha uma marca nova; se a pessoa revoga e consente de novo, ou se a conta muda, o que foi
 * medido antes é descartado, mesmo sem {@code fechar}. Quem envia é o chamador; o endpoint do painel entra num PR
 * do backend, e só deve mandar um resumo quando {@code fechar} o devolver.
 */
const PREFIXO = "nordgames:telemetria:";
/** Mesmo formato de id de jogo que o backend aceita. */
const ID_JOGO = /^[a-z0-9-]{1,40}$/;
/** Revisão pública do build (SHA completo) ou número legado. Não aceitar IDs de deployment ou conta. */
export const versaoTelemetriaValida = (v: string) => /^(?:\d{1,4}|[a-f0-9]{40})$/.test(v);

export type TipoTela = "celular" | "tablet" | "computador";
const TELAS: readonly TipoTela[] = ["celular", "tablet", "computador"];
export interface ResumoJogo {
  jogo: string;
  versao: string;
  tela: TipoTela;
  fpsMediana: number | null;
  fpsPior5: number | null;
  cargaMsMediana: number | null;
  partidas: number;
  quedas: number;
}

const chave = (conta: number | string) => `${PREFIXO}${conta}`;

/** Marca do consentimento vigente da conta, ou null sem consentimento. */
export function marcaConsentimento(conta: number | string): string | null {
  try {
    const v = globalThis.localStorage?.getItem(chave(conta));
    return v && v.startsWith("sim:") ? v : null;
  } catch { return null; }
}

export function consentiu(conta: number | string): boolean { return marcaConsentimento(conta) !== null; }

export function definirConsentimento(conta: number | string, sim: boolean) {
  try {
    // Marca aleatória apenas local, única entre abas; sem entropia/armazenamento, falha fechada.
    const valor = sim ? "sim:" + Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, "0")).join("") : "nao";
    globalThis.localStorage?.setItem(chave(conta), valor);
  } catch { /* aba anônima: não habilita coleta */ }
}

/** Pelo lado menor da tela, sem guardar a medida. */
export function tipoTela(larguraCss: number, alturaCss: number): TipoTela {
  const menor = Math.min(larguraCss, alturaCss);
  return menor < 600 ? "celular" : menor < 900 ? "tablet" : "computador";
}

const percentil = (l: number[], p: number) => {
  if (!l.length) return null;
  const o = [...l].sort((a, b) => a - b);
  return Math.round(o[Math.min(o.length - 1, Math.floor(o.length * p))]);
};

export class TelemetriaJogo {
  private fps: number[] = [];
  private cargas: number[] = [];
  private partidas = 0;
  private quedas = 0;
  private marca: string | null = null;
  private readonly jogo: string;
  private readonly versao: string;
  private readonly tela: TipoTela;
  private readonly valida: boolean;
  private readonly consentimento: () => string | null;

  /**
   * {@code consentimento} devolve a marca vigente (de {@code marcaConsentimento} da conta atual) ou null. Jogo,
   * versão e tela fora do formato canônico desligam a instância: nada é medido.
   */
  constructor(jogo: string, versao: string, tela: TipoTela, consentimento: () => string | null) {
    this.jogo = jogo; this.versao = versao; this.tela = tela; this.consentimento = consentimento;
    this.valida = ID_JOGO.test(jogo) && versaoTelemetriaValida(versao) && TELAS.includes(tela);
  }

  /** Confere o consentimento antes de cada medida: sem ele, ou com outro "sim", descarta o que havia. */
  private ligada(): boolean {
    const agora = this.valida ? this.consentimento() : null;
    if (agora !== this.marca) { this.zerar(); this.marca = agora; }
    return agora !== null;
  }

  /** Uma leitura de fps (por exemplo, a cada segundo do medidor da etapa 24). */
  fpsLido(v: number) { if (this.ligada() && Number.isFinite(v) && v > 0 && this.fps.length < 3600) this.fps.push(v); }
  cargaMedida(ms: number) { if (this.ligada() && Number.isFinite(ms) && ms >= 0 && this.cargas.length < 100) this.cargas.push(ms); }
  /** Fim de partida: {@code caiu} quando a conexão ou o jogo encerrou antes do fim normal. */
  partidaTerminou(caiu: boolean) { if (!this.ligada()) return; this.partidas++; if (caiu) this.quedas++; }

  /** Revogação ou troca de conta avisada pela tela: descarta na hora, sem esperar a próxima medida. */
  descartar() { this.zerar(); this.marca = null; }

  /** Prévia local, sem consumir os dados. Confere consentimento antes de devolvê-los. */
  resumo(): ResumoJogo | null {
    if (!this.ligada() || (!this.fps.length && !this.cargas.length && !this.partidas)) { this.zerar(); return null; }
    const r: ResumoJogo = {
      jogo: this.jogo, versao: this.versao, tela: this.tela,
      fpsMediana: percentil(this.fps, 0.5), fpsPior5: percentil(this.fps, 0.05),
      cargaMsMediana: percentil(this.cargas, 0.5), partidas: this.partidas, quedas: this.quedas,
    };
    return r;
  }

  /** Resumo para enviar, e zera. Null sem consentimento vigente ou sem nada medido. */
  fechar(): ResumoJogo | null { const r = this.resumo(); this.zerar(); return r; }

  private zerar() { this.fps = []; this.cargas = []; this.partidas = 0; this.quedas = 0; }
}
