import { TelemetriaJogo, type TipoTela, type ResumoJogo } from "./telemetriaGames.ts";

export type EnvioTelemetria = Omit<ResumoJogo, "versao"> & { idEnvio: string; consentimento: true };
export type EstadoEnvioTelemetria = "disponivel" | "enviando" | "enviado" | "falhou";

/**
 * Uma sessão de medição local do motor (não do navegador em repouso).
 * O primeiro consentimento é congelado: revogar/reconsentir exige nova partida.
 * Os timestamps nunca entram no resumo. Nenhum timer, rede ou armazenamento de relatórios.
 */
export class MonitorLocalJogo {
  private readonly dados: TelemetriaJogo;
  private readonly marca: string | null;
  private janelaInicio: number | null = null;
  private quadros = 0;
  private primeiro = true;
  private iniciou = false;
  private terminou = false;
  private descartado = false;
  private envio: EnvioTelemetria | null = null;
  private estadoEnvio: EstadoEnvioTelemetria = "disponivel";
  readonly jogo: string;
  private readonly inicioMs: number;
  constructor(jogo: string, versao: string, tela: TipoTela, inicioMs: number, consentimento: () => string | null) {
    this.jogo = jogo; this.inicioMs = inicioMs;
    this.marca = consentimento();
    this.dados = new TelemetriaJogo(jogo, versao, tela, () =>
      !this.descartado && this.marca !== null && this.marca === consentimento() ? this.marca : null);
  }

  /** Chamado somente após desenho real bem-sucedido. Usa relógio sem truncar travadas. */
  quadro(agora: number, parede: number, visivel: boolean, jogando: boolean) {
    if (this.descartado) return;
    if (this.primeiro) {
      this.primeiro = false;
      const carga = parede - this.inicioMs;
      if (visivel && carga >= 0 && carga <= 600_000) this.dados.cargaMedida(carga);
    }
    if (!visivel || !jogando || this.terminou || !Number.isFinite(agora)) { this.pausar(); return; }
    this.iniciou = true;
    if (this.janelaInicio === null || agora <= this.janelaInicio) {
      this.janelaInicio = agora; this.quadros = 0; return;
    }
    this.quadros++;
    const duracao = agora - this.janelaInicio;
    if (duracao >= 1000) {
      this.dados.fpsLido(Math.min(360, Math.max(1, this.quadros * 1000 / duracao)));
      this.janelaInicio = agora; this.quadros = 0;
    }
  }
  pausar() { this.janelaInicio = null; this.quadros = 0; }

  /** Um fim natural ou falha terminal de reconexão por tentativa realmente iniciada. */
  finalizar(caiu: boolean) {
    if (!this.iniciou || this.terminou) return;
    this.terminou = true; this.pausar(); this.dados.partidaTerminou(caiu);
  }
  revanche() { this.iniciou = false; this.terminou = false; this.pausar(); }
  resumo(): ResumoJogo | null { return this.dados.resumo(); }
  estadoManual() { return this.estadoEnvio; }

  /** Só a ação explícita da pessoa pode chamar este método. Retentativa preserva o UUID e o conteúdo. */
  async enviarManual(enviar: (relato: EnvioTelemetria) => Promise<void>, gerarId: () => string = () => crypto.randomUUID()) {
    const r = this.resumo();
    if (!r || this.estadoEnvio === "enviando" || this.estadoEnvio === "enviado") return;
    if (!this.envio) {
      let idEnvio: string;
      try { idEnvio = gerarId(); } catch { this.estadoEnvio = "falhou"; return; }
      // Allowlist: a versão do build e outros identificadores ficam exclusivamente na prévia local.
      this.envio = { jogo: r.jogo, tela: r.tela, fpsMediana: r.fpsMediana, fpsPior5: r.fpsPior5,
        cargaMsMediana: r.cargaMsMediana, partidas: r.partidas, quedas: r.quedas, idEnvio, consentimento: true };
    }
    this.estadoEnvio = "enviando";
    try {
      await enviar(this.envio);
      if (!this.descartado) this.estadoEnvio = "enviado";
    } catch {
      if (!this.descartado) this.estadoEnvio = "falhou";
    }
  }

  descartar() {
    this.descartado = true; this.envio = null; this.estadoEnvio = "disponivel";
    this.dados.descartar(); this.pausar(); this.terminou = true;
  }
}
