/**
 * Sintetizador dos jogos (Web Audio): nenhum arquivo de som. Efeitos 8/16-bit com osciladores, ruído e filtros, e uma
 * trilha de batida simples que acelera nos segundos finais. Os sons passam por três barramentos (música, efeitos e
 * interface, em mixagem.ts), com volume separado e mistura pelo estado da partida. Só começa a tocar depois de um toque/tecla (regra dos navegadores).
 */
import { BARRAMENTOS, ganhoDoBarramento, padraoDaVolta, VOLUMES_PADRAO, type Barramento, type EstadoMix, type Volumes } from "./mixagem.ts";

type Onda = OscillatorType;
/** Volume vindo de fora: não finito mantém o atual (Math.min/max de NaN continua NaN, e o Web Audio lança). */
const volumeSeguro = (v: number, atual: number) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : atual);

class Sintetizador {
  private ctx: AudioContext | null = null;
  private mestre: GainNode | null = null;
  private ruido: AudioBuffer | null = null;
  private musica: { parar: () => void; bpm: number; definirBpm: (b: number) => void } | null = null;
  private barramentos: Partial<Record<Barramento, GainNode>> = {};
  private volumes: Volumes = { ...VOLUMES_PADRAO };
  private estado: EstadoMix = "jogando";
  /** Sons já agendados e ainda tocando: o mudo para todos na hora. */
  private ativos = new Set<AudioScheduledSourceNode>();
  private fontesMusica = new Set<AudioScheduledSourceNode>();
  mudo = false;
  private volume = 1;

  private iniciar(): AudioContext | null {
    if (this.mudo || typeof window === "undefined") return null;
    if (!this.ctx) {
      const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!C) return null;
      this.ctx = new C();
      this.mestre = this.ctx.createGain();
      this.mestre.gain.value = this.volume * 0.35;
      const comp = this.ctx.createDynamicsCompressor();
      this.mestre.connect(comp).connect(this.ctx.destination);
      for (const b of BARRAMENTOS) {
        const g = this.ctx.createGain();
        g.gain.value = ganhoDoBarramento(b, this.estado, this.volumes);
        g.connect(this.mestre);
        this.barramentos[b] = g;
      }
      const n = this.ctx.sampleRate;
      this.ruido = this.ctx.createBuffer(1, n, n);
      const d = this.ruido.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  /** Chamado num toque ou tecla: libera o áudio no navegador. */
  destravar() {
    this.iniciar();
  }

  definirVolume(volume: number) {
    this.volume = volumeSeguro(volume, this.volume);
    if (this.mestre && this.ctx) this.mestre.gain.setTargetAtTime(this.mudo ? 0 : this.volume * 0.35, this.ctx.currentTime, 0.015);
  }

  /** Volume de um barramento (música, efeitos ou interface), de 0 a 1. */
  definirVolumeBarramento(barramento: Barramento, volume: number) {
    this.volumes = { ...this.volumes, [barramento]: volumeSeguro(volume, this.volumes[barramento]) };
    this.aplicarMix();
  }

  /** Mistura pelo estado da partida (etapa 21). Sem chamar, vale "jogando", que soa como antes. */
  definirEstado(estado: EstadoMix) {
    this.estado = estado;
    this.aplicarMix();
  }

  private aplicarMix() {
    if (!this.ctx) return;
    for (const b of BARRAMENTOS) this.barramentos[b]?.gain.setTargetAtTime(ganhoDoBarramento(b, this.estado, this.volumes), this.ctx.currentTime, 0.08);
  }

  private saida(b: Barramento): AudioNode | null { return this.barramentos[b] ?? this.mestre; }

  /**
   * Mudo para a trilha e todo som já agendado (até os que começariam daqui a pouco) e zera o mestre na hora; ao tirar
   * o mudo, o mestre volta ao volume.
   */
  definirMudo(m: boolean) {
    this.mudo = m;
    if (m) {
      this.pararMusica();
      for (const fonte of this.ativos) { try { fonte.stop(); } catch { /* já parou */ } }
      this.ativos.clear();
    }
    if (this.mestre && this.ctx) {
      this.mestre.gain.cancelScheduledValues?.(this.ctx.currentTime);
      this.mestre.gain.setValueAtTime(m ? 0 : this.volume * 0.35, this.ctx.currentTime);
    }
  }

  /** Guarda o som agendado até ele terminar, para o mudo conseguir parar. */
  private agendar(fonte: AudioScheduledSourceNode, barramento: Barramento) {
    this.ativos.add(fonte);
    if (barramento === "musica") this.fontesMusica.add(fonte);
    fonte.onended = () => { this.ativos.delete(fonte); this.fontesMusica.delete(fonte); };
  }

  /** Quantos sons estão agendados ou tocando agora. */
  get tocando(): number { return this.ativos.size; }
  get musicaAtiva(): boolean { return this.musica !== null; }

  private tom(freq: number, dur: number, onda: Onda = "square", vol = 0.3, ate?: number, atraso = 0, barramento: Barramento = "efeitos") {
    const c = this.iniciar();
    const destino = this.saida(barramento);
    if (!c || !destino) return;
    const t = c.currentTime + atraso;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = onda;
    o.frequency.setValueAtTime(freq, t);
    if (ate) o.frequency.exponentialRampToValueAtTime(Math.max(20, ate), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(destino);
    o.start(t);
    o.stop(t + dur + 0.02);
    this.agendar(o, barramento);
  }

  private chiado(dur: number, vol = 0.4, filtro = 1200, tipo: BiquadFilterType = "lowpass", ateFiltro?: number, atraso = 0, barramento: Barramento = "efeitos") {
    const c = this.iniciar();
    const destino = this.saida(barramento);
    if (!c || !destino || !this.ruido) return;
    const t = c.currentTime + atraso;
    const s = c.createBufferSource();
    s.buffer = this.ruido;
    const f = c.createBiquadFilter();
    f.type = tipo;
    f.frequency.setValueAtTime(filtro, t);
    if (ateFiltro) f.frequency.exponentialRampToValueAtTime(ateFiltro, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f).connect(g).connect(destino);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.02);
    this.agendar(s, barramento);
  }

  // ---- efeitos
  explosao(forca = 1) {
    this.chiado(0.5 + forca * 0.15, 0.55, 2400, "lowpass", 90);
    this.tom(110, 0.35, "sawtooth", 0.25, 32);
  }
  colocar() { this.tom(220, 0.08, "square", 0.18, 110); }
  powerup() { [523, 659, 784, 1047].forEach((f, i) => this.tom(f, 0.09, "square", 0.16, undefined, i * 0.055)); }
  maldicao() { [400, 300, 220].forEach((f, i) => this.tom(f, 0.14, "sawtooth", 0.15, f * 0.8, i * 0.09)); }
  moeda() { this.tom(988, 0.06, "square", 0.15); this.tom(1319, 0.18, "square", 0.15, undefined, 0.06); }
  morte() { this.tom(660, 0.6, "triangle", 0.3, 80); this.chiado(0.3, 0.2, 800); }
  escudo() { this.tom(880, 0.25, "sine", 0.25, 1760); }
  chute() { this.tom(160, 0.07, "square", 0.2, 320); this.chiado(0.08, 0.2, 3000, "highpass"); }
  arremesso() { this.tom(300, 0.25, "triangle", 0.2, 900); }
  bloco() { this.tom(90, 0.12, "square", 0.25, 50); this.chiado(0.1, 0.25, 600); }
  clique() { this.tom(700, 0.04, "square", 0.1, undefined, 0, "interface"); }
  contagem(final = false) { this.tom(final ? 1046 : 523, final ? 0.4 : 0.15, "square", 0.22, undefined, 0, "interface"); }
  alerta() { this.tom(880, 0.12, "square", 0.2, undefined, 0, "interface"); this.tom(660, 0.12, "square", 0.2, undefined, 0.14, "interface"); }
  vitoria() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tom(f, i === 5 ? 0.6 : 0.14, "square", 0.2, undefined, i * 0.13)); }

  // ---- notas avulsas (o jogo de ritmo toca a própria música no compasso das notas).
  /** Uma nota musical (frequência em Hz) agora ou daqui a {@code atraso} segundos. */
  nota(freq: number, dur = 0.2, onda: Onda = "triangle", vol = 0.2, atraso = 0) { this.tom(freq, dur, onda, vol, undefined, atraso); }
  /** Bateria: bumbo, caixa ou chimbal. */
  bateria(peca: "bumbo" | "caixa" | "chimbal", atraso = 0) {
    if (peca === "bumbo") this.tom(120, 0.12, "sine", 0.4, 45, atraso);
    else if (peca === "caixa") this.chiado(0.1, 0.22, 1800, "bandpass", undefined, atraso);
    else this.chiado(0.03, 0.07, 8000, "highpass", undefined, atraso);
  }

  // ---- trilha: baixo + caixa + chimbal num loop de 16 tempos, com o BPM ajustável (acelera no fim da partida).
  tocarMusica(bpm = 132, escala = [0, 3, 5, 7, 10], variar = true) {
    this.pararMusica();
    const c = this.iniciar();
    if (!c) return;
    let passo = 0;
    let atual = Number.isFinite(bpm) && bpm > 0 ? Math.max(45, Math.min(220, bpm)) : 132;
    const graus = escala.length && escala.every(n => Number.isFinite(n) && n >= -24 && n <= 24) ? [...escala] : [0, 3, 5, 7, 10];
    let proximo = c.currentTime + 0.05;
    const raiz = 55;
    const timer = window.setInterval(() => {
      if (!this.ctx) return;
      const agora = this.ctx.currentTime, intervalo = 60 / atual / 4;
      // Ao voltar de uma aba suspensa, pule a fila velha em vez de tocar tudo junto.
      if (proximo < agora - 0.12) { passo += Math.floor((agora - proximo) / intervalo); proximo = agora + 0.03; }
      for (let agendados = 0; agendados < 8 && proximo < agora + 0.12; agendados++) {
        const tempo = Math.max(0, proximo - agora);
        const padrao = padraoDaVolta(Math.floor(passo / 16), variar);
        const nota = raiz * 2 ** (graus[padrao[passo % 16] % graus.length] / 12);
        if (passo % 2 === 0) this.tom(nota, 0.16, "triangle", 0.22, undefined, tempo, "musica");
        if (passo % 4 === 2) this.chiado(0.09, 0.18, 1800, "bandpass", undefined, tempo, "musica");
        if (passo % 4 === 0) this.tom(120, 0.1, "sine", 0.35, 45, tempo, "musica");
        this.chiado(0.025, 0.06, 8000, "highpass", undefined, tempo, "musica");
        if (passo % 8 === 6) this.tom(nota * 4, 0.1, "square", 0.05, undefined, tempo, "musica");
        proximo += intervalo;
        passo++;
      }
    }, 25);
    this.musica = { parar: () => window.clearInterval(timer), bpm, definirBpm: b => { if (Number.isFinite(b) && b > 0) atual = Math.max(45, Math.min(220, b)); } };
  }

  acelerarMusica(bpm: number) {
    this.musica?.definirBpm(bpm);
  }

  pararMusica() {
    this.musica?.parar();
    this.musica = null;
    for (const f of this.fontesMusica) { try { f.stop(); } catch { /* ja terminou */ } this.ativos.delete(f); }
    this.fontesMusica.clear();
  }
}

export const som = new Sintetizador();
