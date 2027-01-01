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
  mudo = false;
  private volume = 1;

  private iniciar(): AudioContext | null {
    if (this.mudo) return null;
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
  private agendar(fonte: AudioScheduledSourceNode) {
    this.ativos.add(fonte);
    fonte.onended = () => { this.ativos.delete(fonte); };
  }

  /** Quantos sons estão agendados ou tocando agora. */
  get tocando(): number { return this.ativos.size; }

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
    this.agendar(o);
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
    this.agendar(s);
  }

  /** Voz contínua original de monoposto, ligada somente ao barramento de efeitos. */
  criarMotorCorrida() {
    let voz: { o: OscillatorNode; g: GainNode } | null = null, morto = false;
    const parar = () => {
      if (!voz) return;
      const { o, g } = voz; voz = null;
      this.ativos.delete(o);
      try { o.stop(); } catch { /* o mudo pode ter interrompido a voz */ }
      try { o.disconnect(); g.disconnect(); } catch { /* já desconectado */ }
    };
    return {
      atualizar: (rpm: number, acelerando: boolean, ativo: boolean) => {
        if (morto || !ativo || this.mudo || !Number.isFinite(rpm)) { parar(); return; }
        // Só uma partida que já destravou o contexto via toque/tecla pode criar a voz.
        const c = this.ctx, destino = this.saida("efeitos");
        if (!c || c.state !== "running" || !destino) { parar(); return; }
        rpm = Math.max(0, Math.min(1, rpm));
        if(voz&&!this.ativos.has(voz.o)){try{voz.o.disconnect();voz.g.disconnect();}catch{/* já liberado */}voz=null;}
        if (!voz) {
          const o = c.createOscillator(), g = c.createGain();
          o.type = "triangle"; g.gain.value = 0;
          o.connect(g).connect(destino); voz = { o, g }; this.ativos.add(o);
          o.onended = () => { this.ativos.delete(o); if (voz?.o === o) voz = null; try { o.disconnect(); g.disconnect(); } catch { /* já liberado */ } };
          o.frequency.setValueAtTime(48, c.currentTime); o.start();
        }
        // Motor 8-bit suave: rotação e intensidade dependem do veículo, não de música em loop.
        voz.o.frequency.setTargetAtTime(48 + 168*rpm, c.currentTime, .045);
        voz.g.gain.setTargetAtTime((.018 + .038*rpm)*(acelerando?1:.6), c.currentTime, .055);
      },
      parar, destruir: () => { if(morto)return;morto=true;parar(); },
    };
  }
  microBatida(){if(this.ctx?.state!=="running")return;this.tom(112,.11,"triangle",.19,43);this.chiado(.14,.13,2300,"bandpass",500);}
  microTurbo(){if(this.ctx?.state!=="running")return;this.tom(72,.18,"sawtooth",.095,232);this.chiado(.15,.08,1800,"bandpass",4200);}
  microDerrapagem(){if(this.ctx?.state!=="running")return;this.chiado(.12,.065,3200,"highpass",1500);}
  microVolta(){if(this.ctx?.state!=="running")return;this.tom(460,.065,"triangle",.10);this.tom(740,.11,"sine",.11,890,.045);}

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
  // Pulsos autorais de Space Run: timbre eletronicamente sintético no barramento de efeitos.
  pulsoEspacial() { this.tom(950, .09, "triangle", .17, 130); this.tom(410, .045, "square", .06, 160); }
  impactoEspacial() { this.tom(320, .14, "triangle", .19, 70); this.chiado(.13,.13,1450,"lowpass",250); }
  /** Timbres originais de Caos, só no barramento de efeitos. */
  carroBatida(forca:number) {
    const f=Number.isFinite(forca)?Math.max(0,Math.min(1,forca)):0;
    this.tom(105+f*42,.13,"triangle",.13+f*.11,38);
    this.chiado(.14+f*.08,.12+f*.12,2700,"bandpass",430);
  }
  carroNitro(){this.tom(65,.20,"sawtooth",.10,185);this.chiado(.19,.11,1600,"bandpass",4600);}
  carroDerrapagem(){this.chiado(.12,.085,3500,"highpass",1250);}
  carroDestruido(){this.tom(96,.40,"triangle",.23,27);this.chiado(.48,.23,2300,"lowpass",100);}
  carroEntrega(){this.tom(440,.07,"triangle",.12);this.tom(780,.14,"sine",.14,930,.06);}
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
  tocarMusica(bpm = 132, escala = [0, 3, 5, 7, 10], variar = false) {
    this.pararMusica();
    const c = this.iniciar();
    if (!c) return;
    let passo = 0;
    let atual = bpm;
    let proximo = c.currentTime + 0.05;
    const raiz = 55;
    const timer = window.setInterval(() => {
      if (!this.ctx) return;
      while (proximo < this.ctx.currentTime + 0.12) {
        const tempo = proximo - this.ctx.currentTime;
        const padrao = padraoDaVolta(Math.floor(passo / 16), variar);
        const nota = raiz * 2 ** (escala[padrao[passo % 16] % escala.length] / 12);
        if (passo % 2 === 0) this.tom(nota, 0.16, "triangle", 0.22, undefined, tempo, "musica");
        if (passo % 4 === 2) this.chiado(0.09, 0.18, 1800, "bandpass", undefined, tempo, "musica");
        if (passo % 4 === 0) this.tom(120, 0.1, "sine", 0.35, 45, tempo, "musica");
        this.chiado(0.025, 0.06, 8000, "highpass", undefined, tempo, "musica");
        if (passo % 8 === 6) this.tom(nota * 4, 0.1, "square", 0.05, undefined, tempo, "musica");
        proximo += 60 / atual / 4;
        passo++;
      }
    }, 25);
    this.musica = { parar: () => window.clearInterval(timer), bpm, definirBpm: b => { atual = b; } };
  }

  acelerarMusica(bpm: number) {
    this.musica?.definirBpm(bpm);
  }

  pararMusica() {
    this.musica?.parar();
    this.musica = null;
  }
}

export const som = new Sintetizador();
