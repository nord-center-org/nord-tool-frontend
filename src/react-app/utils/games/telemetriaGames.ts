/**
 * Telemetria mínima dos games, etapa 306 do plano NordGames: três números por jogo (fps, tempo de carga e queda de
 * partida), só com o consentimento da pessoa e sem dado pessoal. O resumo não leva conta, nome, código de sala,
 * endereço nem identificador de aparelho: só o jogo, a versão, o tipo de tela e números agregados.
 *
 * Começa desligada. Quem envia é o chamador ({@code enviar}); o endpoint do painel entra num PR do backend.
 */
const CHAVE = "nordgames:telemetria";

export type TipoTela = "celular" | "tablet" | "computador";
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

export function consentiu(): boolean {
  try { return globalThis.localStorage?.getItem(CHAVE) === "sim"; } catch { return false; }
}

export function definirConsentimento(sim: boolean) {
  try { globalThis.localStorage?.setItem(CHAVE, sim ? "sim" : "nao"); } catch { /* aba anônima: fica desligada */ }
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
  private readonly jogo: string;
  private readonly versao: string;
  private readonly tela: TipoTela;
  private readonly ligada: () => boolean;
  constructor(jogo: string, versao: string, tela: TipoTela, ligada: () => boolean = consentiu) {
    this.jogo = jogo; this.versao = versao; this.tela = tela; this.ligada = ligada;
  }

  /** Uma leitura de fps (por exemplo, a cada segundo do medidor da etapa 24). */
  fpsLido(v: number) { if (this.ligada() && Number.isFinite(v) && v > 0 && this.fps.length < 3600) this.fps.push(v); }
  cargaMedida(ms: number) { if (this.ligada() && Number.isFinite(ms) && ms >= 0 && this.cargas.length < 100) this.cargas.push(ms); }
  /** Fim de partida: {@code caiu} quando a conexão ou o jogo encerrou antes do fim normal. */
  partidaTerminou(caiu: boolean) { if (!this.ligada()) return; this.partidas++; if (caiu) this.quedas++; }

  /** Resumo para enviar, e zera. Null sem consentimento ou sem nada medido. */
  fechar(): ResumoJogo | null {
    if (!this.ligada() || (!this.fps.length && !this.cargas.length && !this.partidas)) { this.zerar(); return null; }
    const r: ResumoJogo = {
      jogo: this.jogo, versao: this.versao, tela: this.tela,
      fpsMediana: percentil(this.fps, 0.5), fpsPior5: percentil(this.fps, 0.05),
      cargaMsMediana: percentil(this.cargas, 0.5), partidas: this.partidas, quedas: this.quedas,
    };
    this.zerar();
    return r;
  }

  private zerar() { this.fps = []; this.cargas = []; this.partidas = 0; this.quedas = 0; }
}
