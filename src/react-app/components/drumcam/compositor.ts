import {
  CANAL_PADRAO, DIMENSOES, FILTRO_NEUTRO, cssDoFiltro, formatoDeGravacao, ganhoEfetivo, nivelDoMedidor, retanguloDeDesenho,
  type Camada, type Canal, type Filtro, type Formato,
} from "@/react-app/utils/drumcamAoVivo";
import { completarDuracaoWebm, tempoContinuoParaWebm } from "@/react-app/utils/duracaoWebm";
import { dimensoesGiradas, recorteComZoom, type AjusteCamera, type Deslocamento } from "@/react-app/utils/ajusteCamera";

/**
 * Drumcam v8: um quadro-chave por segundo nos vídeos gravados. O WebM do navegador sai sem índice; com quadros-chave
 * raros, o editor, ao pular para um ponto, começava a desenhar no meio de um quadro e a imagem saía quadriculada.
 * (Navegador que não conhece a opção só a ignora.)
 */
export const QUADRO_CHAVE = { videoKeyFrameIntervalDuration: 1000 } as MediaRecorderOptions;

export type TipoTrilha = "metronomo" | "participante" | "camera" | "mesa";
/** Uma trilha de áudio gravada à parte. `inicio`: segundo da gravação em que ela começou. */
export interface TrilhaGravada { id: string; nome: string; tipo: TipoTrilha; blob: Blob; inicio: number }
interface GravadorTrilha { rec: MediaRecorder; partes: Blob[]; nome: string; tipo: TipoTrilha; inicio: number; id: string }

export interface Fonte {
  id: string;
  video: HTMLVideoElement;
  camada: Camada;
  filtro: Filtro;
  canal: Canal;
  /** Zoom que a câmera não faz sozinha (corte no centro). */
  zoomDigital: number;
  /** Drumcam v7: girar e espelhar a câmera (vale também no arquivo gravado) e o recorte arrastado depois do zoom. */
  ajuste?: AjusteCamera;
  desloc?: Deslocamento;
  giro?: HTMLCanvasElement;
  audio?: { origem: AudioNode; ganho: GainNode; pan: StereoPannerNode; medidor: AnalyserNode; chave: MediaStream | HTMLMediaElement };
}

/**
 * Mesa de corte do estúdio: desenha as câmeras num canvas (posição, recorte, filtros, espelho, cantos arredondados,
 * vinheta), mistura o áudio de cada uma (ganho, mudo, solo, pan) e grava o resultado. Serve tanto para o ao vivo
 * (vídeos com o stream do WebRTC) quanto para a montagem em alta qualidade (vídeos com os arquivos das câmeras).
 */
export class Compositor {
  readonly canvas = document.createElement("canvas");
  private ctx: CanvasRenderingContext2D;
  readonly audio: AudioContext;
  private mestre: GainNode;
  private medidorMestre: AnalyserNode;
  private destino: MediaStreamAudioDestinationNode;
  private destinoCall: MediaStreamAudioDestinationNode;
  private escuta: GainNode;
  fontes = new Map<string, Fonte>();
  fundo = "#000000";
  private quadro = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private gravador: MediaRecorder | null = null;
  private partes: Blob[] = [];
  private ultimoTimecode = -1;
  /** Drumcam v5: cada câmera gravada separada também (para o editor refazer o layout e a mixagem depois). */
  private separados = new Map<string, { rec: MediaRecorder; partes: Blob[] }>();
  private audioSeparados = new Map<string, { destino: MediaStreamAudioDestinationNode; nome: string; tipo: TipoTrilha }>();
  private gravadoresAudio = new Map<string, GravadorTrilha>();
  /** Trilhas que terminaram no meio da gravação (alguém saiu da call): entram no resultado ao parar. */
  private trilhasProntas: TrilhaGravada[] = [];
  private mime = "";
  /**
   * Drumcam v8: o que toca aqui (música de fundo, metrônomo) chega na hora; a imagem das câmeras chega pela rede um
   * pouco depois. Esse atraso segura o som local no caminho da gravação para ele cair junto com a imagem.
   */
  private atrasos: DelayNode[] = [];
  atrasoLocal = 0;
  /** Drumcam v8: participantes da Sala de Voz (entram na gravação e cada um também numa trilha só dele). */
  private participantes = new Map<string, { origem: MediaStreamAudioSourceNode; ganho: GainNode; destino: MediaStreamAudioDestinationNode; chave: MediaStream }>();
  gravandoDesde: number | null = null;
  /** Drumcam v5: desenho por cima das câmeras (textos e transições do editor). */
  sobreposicao: ((ctx: CanvasRenderingContext2D, w: number, h: number) => void) | null = null;

  constructor(public formato: Formato = "16:9") {
    this.ctx = this.canvas.getContext("2d", { alpha: false })!;
    this.redimensionar(formato);
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.audio = new AC();
    this.mestre = this.audio.createGain();
    this.medidorMestre = this.audio.createAnalyser();
    this.medidorMestre.fftSize = 1024;
    this.destino = this.audio.createMediaStreamDestination();
    this.destinoCall = this.audio.createMediaStreamDestination();
    this.escuta = this.audio.createGain();
    this.escuta.gain.value = 0;
    this.mestre.connect(this.medidorMestre);
    this.mestre.connect(this.destino);
    this.mestre.connect(this.destinoCall);
    this.mestre.connect(this.escuta);
    this.escuta.connect(this.audio.destination);
    this.desenhar = this.desenhar.bind(this);
    this.agendar();
  }

  redimensionar(formato: Formato) {
    this.formato = formato;
    const d = DIMENSOES[formato];
    this.canvas.width = d.w;
    this.canvas.height = d.h;
  }

  /** Câmera nova (ou troca do vídeo da mesma câmera). */
  fonte(id: string, video: HTMLVideoElement, camada: Camada, audio: MediaStream | HTMLMediaElement | null): Fonte {
    let f = this.fontes.get(id);
    if (!f) {
      f = { id, video, camada, filtro: { ...FILTRO_NEUTRO }, canal: { ...CANAL_PADRAO }, zoomDigital: 1 };
      this.fontes.set(id, f);
    }
    f.video = video;
    f.camada = camada;
    if (audio && f.audio?.chave !== audio) this.ligarAudio(f, audio);
    return f;
  }

  private ligarAudio(f: Fonte, audio: MediaStream | HTMLMediaElement) {
    f.audio?.origem.disconnect();
    f.audio?.ganho.disconnect();
    let origem: AudioNode;
    if (audio instanceof MediaStream) {
      if (!audio.getAudioTracks().length) { f.audio = undefined; return; }
      origem = this.audio.createMediaStreamSource(audio);
    } else origem = this.audio.createMediaElementSource(audio);
    const ganho = this.audio.createGain(), pan = this.audio.createStereoPanner(), medidor = this.audio.createAnalyser();
    medidor.fftSize = 1024;
    origem.connect(ganho).connect(pan).connect(this.mestre);
    origem.connect(medidor);
    f.audio = { origem, ganho, pan, medidor, chave: audio };
    this.aplicarMixer();
  }

  remover(id: string) {
    const f = this.fontes.get(id);
    f?.audio?.origem.disconnect();
    f?.audio?.ganho.disconnect();
    this.fontes.delete(id);
  }

  /** Ganhos de todos os canais (o solo de um muda os outros). */
  aplicarMixer(mestre?: number) {
    const algumSolo = [...this.fontes.values()].some(f => f.canal.solo);
    for (const f of this.fontes.values()) {
      if (!f.audio) continue;
      f.audio.ganho.gain.setTargetAtTime(ganhoEfetivo(f.canal, algumSolo), this.audio.currentTime, 0.02);
      f.audio.pan.pan.setTargetAtTime(f.canal.pan, this.audio.currentTime, 0.02);
    }
    if (mestre !== undefined) this.mestre.gain.setTargetAtTime(mestre, this.audio.currentTime, 0.02);
  }

  /**
   * Drumcam v5: põe uma cadeia de tratamento (filtros, compressor, limitador) entre o mestre e as saídas (medidor,
   * gravação e fone). `entrada` recebe o mestre; `saida` vai para as saídas.
   */
  cadeiaMestre(entrada: AudioNode, saida: AudioNode) {
    this.mestre.disconnect();
    this.mestre.connect(entrada);
    saida.connect(this.medidorMestre);
    saida.connect(this.destino);
    saida.connect(this.destinoCall);
    saida.connect(this.escuta);
  }

  /**
   * Drumcam v6: música de fundo. Entra no mestre (vai para a gravação, com o volume de `gravacao`) e, à parte, no
   * alto-falante deste aparelho (`alto`, começa mudo: com o mestre já no fone, tocaria duas vezes).
   */
  musica(el: HTMLMediaElement): { gravacao: GainNode; alto: GainNode } {
    const origem = this.audio.createMediaElementSource(el);
    const gravacao = this.audio.createGain(), alto = this.audio.createGain();
    alto.gain.value = 0;
    origem.connect(gravacao).connect(this.novoAtraso()).connect(this.mestre);
    origem.connect(alto).connect(this.audio.destination);
    return { gravacao, alto };
  }

  /** Drumcam v5: áudio que entra direto no mestre, sem imagem (o áudio da mesa importado no editor). */
  audioExtra(el: HTMLMediaElement): GainNode {
    const g = this.audio.createGain();
    this.audio.createMediaElementSource(el).connect(g).connect(this.mestre);
    return g;
  }

  /** Mixagem do Estúdio para publicação na Sala de Voz (não inclui o áudio recebido da call). */
  faixaParaCall(): MediaStream { return this.destinoCall.stream; }

  /** Barramento do metrônomo: separado para poder incluí-lo/excluí-lo da gravação. */
  metronomo(): { gravacao: GainNode; alto: GainNode; isolado: GainNode; gravarTrilha: (sim: boolean) => void } {
    const gravacao = this.audio.createGain();
    const alto = this.audio.createGain();
    const isolado = this.audio.createGain();
    const destino = this.audio.createMediaStreamDestination();
    alto.connect(this.audio.destination);
    gravacao.connect(this.novoAtraso()).connect(this.mestre);
    isolado.connect(this.novoAtraso()).connect(destino);
    // v8: a trilha do metrônomo só vai para a gravação enquanto ele está ligado (sem arquivo mudo na Galeria).
    const gravarTrilha = (sim: boolean) => this.registrarTrilhaAudio("metronomo", sim ? destino : null, "Metrônomo", "metronomo");
    return { gravacao, alto, isolado, gravarTrilha };
  }

  registrarTrilhaAudio(id: string, destino: MediaStreamAudioDestinationNode | null, nome = id, tipo: TipoTrilha = "mesa") {
    if (destino) {
      this.audioSeparados.set(id, { destino, nome, tipo });
      if (this.gravador && !this.gravadoresAudio.has(id)) this.gravarTrilha(id);
    } else {
      this.fecharTrilha(id);
      this.audioSeparados.delete(id);
    }
  }

  private novoAtraso(): DelayNode {
    const d = this.audio.createDelay(3);
    d.delayTime.value = this.atrasoLocal;
    this.atrasos.push(d);
    return d;
  }

  /** Drumcam v8: quanto (segundos) segurar o som local para cair junto com a imagem das câmeras. */
  definirAtrasoLocal(segundos: number) {
    const s = Math.max(0, Math.min(2.5, Number.isFinite(segundos) ? segundos : 0));
    this.atrasoLocal = s;
    for (const d of this.atrasos) d.delayTime.setTargetAtTime(s, this.audio.currentTime, 0.05);
  }

  /**
   * Drumcam v8: liga (ou troca) um participante da Sala de Voz. Ele entra na gravação (não no retorno da call, para
   * ninguém se ouvir de volta, nem no fone daqui, que a Sala de Voz já toca) e também numa trilha só dele.
   */
  ligarParticipante(id: string, nome: string, stream: MediaStream) {
    const atual = this.participantes.get(id);
    const chave = `voz-${id}`;
    if (atual?.chave === stream) { const t = this.audioSeparados.get(chave); if (t) t.nome = nome; return; }
    this.desligarParticipante(id);
    if (!stream.getAudioTracks().length) return;
    const origem = this.audio.createMediaStreamSource(stream);
    const ganho = this.audio.createGain();
    const destino = this.audio.createMediaStreamDestination();
    origem.connect(ganho).connect(this.destino);
    origem.connect(destino);
    this.participantes.set(id, { origem, ganho, destino, chave: stream });
    this.registrarTrilhaAudio(chave, destino, nome, "participante");
  }

  desligarParticipante(id: string) {
    const p = this.participantes.get(id);
    if (!p) return;
    this.registrarTrilhaAudio(`voz-${id}`, null);
    p.origem.disconnect(); p.ganho.disconnect();
    this.participantes.delete(id);
  }

  get idsParticipantes() { return [...this.participantes.keys()]; }

  /** Começa a gravar uma trilha separada (no começo da gravação ou quando ela aparece no meio). */
  private gravarTrilha(id: string) {
    const t = this.audioSeparados.get(id);
    if (!t) return;
    try {
      const rec = new MediaRecorder(t.destino.stream, { mimeType: this.mime || undefined, audioBitsPerSecond: 192_000 });
      const inicio = this.gravandoDesde ? Math.max(0, (Date.now() - this.gravandoDesde) / 1000) : 0;
      // Cada entrada vira um arquivo; quem sai e volta ganha outro, no ponto em que voltou.
      const item: GravadorTrilha = { rec, partes: [], nome: t.nome, tipo: t.tipo, inicio, id: inicio > 0 ? `${id}@${Math.round(inicio * 1000)}` : id };
      rec.ondataavailable = ev => { if (ev.data.size) item.partes.push(ev.data); };
      rec.start(1000);
      this.gravadoresAudio.set(id, item);
    } catch { /* trilha opcional indisponível neste navegador */ }
  }

  private pararTrilha(g: GravadorTrilha): Promise<TrilhaGravada> {
    return new Promise(ok => {
      const fim = () => ok({ id: g.id, nome: g.nome, tipo: g.tipo, inicio: g.inicio, blob: new Blob(g.partes, { type: g.rec.mimeType || "audio/webm" }) });
      if (g.rec.state === "inactive") fim(); else { g.rec.onstop = fim; g.rec.stop(); }
    });
  }

  private fecharTrilha(id: string) {
    const g = this.gravadoresAudio.get(id);
    if (!g) return;
    this.gravadoresAudio.delete(id);
    void this.pararTrilha(g).then(t => { if (t.blob.size) this.trilhasProntas.push(t); });
  }

  /** Drumcam v5: ganho de um canal na hora (o editor muda a cada quadro, com os destaques). */
  ganhoDireto(id: string, ganho: number, pan = 0) {
    const f = this.fontes.get(id);
    if (!f?.audio) return;
    f.audio.ganho.gain.setTargetAtTime(ganho, this.audio.currentTime, 0.03);
    f.audio.pan.pan.setTargetAtTime(pan, this.audio.currentTime, 0.03);
  }

  /** Ouvir a mistura neste aparelho (fone). Desligado por padrão, para não microfonar. */
  ouvir(ligado: boolean) { this.escuta.gain.setTargetAtTime(ligado ? 1 : 0, this.audio.currentTime, 0.02); }

  /** Próximo do teto digital: é um alerta de pico, não um diagnóstico de chiado. */
  picoMestre(): boolean {
    const amostras = new Float32Array(this.medidorMestre.fftSize);
    this.medidorMestre.getFloatTimeDomainData(amostras);
    return amostras.some(a => Math.abs(a) >= 0.988);
  }

  /** Níveis dos medidores (0 a 1) de cada câmera e do mestre. */
  niveis(): { mestre: number; canais: Record<string, number> } {
    const ler = (a: AnalyserNode) => { const b = new Float32Array(a.fftSize); a.getFloatTimeDomainData(b); return nivelDoMedidor(b); };
    const canais: Record<string, number> = {};
    for (const f of this.fontes.values()) canais[f.id] = f.audio ? ler(f.audio.medidor) * (f.canal.mudo ? 0.25 : 1) : 0;
    return { mestre: ler(this.medidorMestre), canais };
  }

  // O desenho continua com a aba em segundo plano (o requestAnimationFrame para; o timer não).
  private agendar() {
    if (document.hidden || this.gravador) this.timer = setTimeout(this.desenhar, 1000 / 30);
    else this.quadro = requestAnimationFrame(this.desenhar);
  }

  private desenhar() {
    const { ctx, canvas } = this;
    const W = canvas.width, H = canvas.height;
    ctx.filter = "none";
    ctx.fillStyle = this.fundo;
    ctx.fillRect(0, 0, W, H);
    const ordem = [...this.fontes.values()].filter(f => f.camada.visivel).sort((a, b) => a.camada.z - b.camada.z);
    for (const f of ordem) {
      const v = f.video;
      if (v.readyState < 2 || !v.videoWidth) continue;
      // v7: girar/espelhar a câmera primeiro (num quadro à parte), depois o zoom digital corta onde a pessoa arrastou.
      let origem: CanvasImageSource = v, ow = v.videoWidth, oh = v.videoHeight;
      const aj = f.ajuste;
      if (aj && (aj.rotacao || aj.espelho)) {
        const g = f.giro ?? (f.giro = document.createElement("canvas"));
        const d = dimensoesGiradas(ow, oh, aj.rotacao);
        if (g.width !== d.w || g.height !== d.h) { g.width = d.w; g.height = d.h; }
        const gc = g.getContext("2d");
        if (gc) {
          gc.setTransform(1, 0, 0, 1, 0, 0);
          gc.translate(d.w / 2, d.h / 2);
          gc.rotate((aj.rotacao * Math.PI) / 180);
          if (aj.espelho) gc.scale(-1, 1);
          gc.drawImage(v, -ow / 2, -oh / 2, ow, oh);
          origem = g; ow = d.w; oh = d.h;
        }
      }
      const rc = recorteComZoom(ow, oh, f.zoomDigital, f.desloc ?? { x: 0, y: 0 });
      const vw = rc.sw, vh = rc.sh, ox = rc.sx, oy = rc.sy;
      const r = retanguloDeDesenho(vw, vh, f.camada, W, H);
      ctx.save();
      const raio = f.camada.raio * Math.min(r.dw, r.dh);
      ctx.beginPath();
      if (raio > 0 && "roundRect" in ctx) ctx.roundRect(f.camada.x * W, f.camada.y * H, f.camada.w * W, f.camada.h * H, raio);
      else ctx.rect(f.camada.x * W, f.camada.y * H, f.camada.w * W, f.camada.h * H);
      ctx.clip();
      ctx.filter = cssDoFiltro(f.filtro);
      if (f.camada.espelhar) {
        ctx.translate(r.dx + r.dw, r.dy);
        ctx.scale(-1, 1);
        ctx.drawImage(origem, ox + r.sx, oy + r.sy, r.sw, r.sh, 0, 0, r.dw, r.dh);
      } else ctx.drawImage(origem, ox + r.sx, oy + r.sy, r.sw, r.sh, r.dx, r.dy, r.dw, r.dh);
      ctx.filter = "none";
      if (f.filtro.vinheta > 0) {
        const cx = r.dx + r.dw / 2, cy = r.dy + r.dh / 2;
        const g = ctx.createRadialGradient(cx, cy, Math.min(r.dw, r.dh) * 0.3, cx, cy, Math.hypot(r.dw, r.dh) / 2);
        g.addColorStop(0, "rgba(0,0,0,0)");
        g.addColorStop(1, `rgba(0,0,0,${f.filtro.vinheta / 100})`);
        ctx.fillStyle = g;
        ctx.fillRect(r.dx, r.dy, r.dw, r.dh);
      }
      ctx.restore();
    }
    this.sobreposicao?.(ctx, W, H);
    this.agendar();
  }

  /**
   * Começa a gravar o programa (imagem + mistura). Com `separadas`, grava também cada câmera ao vivo no arquivo dela
   * (imagem e som originais), para editar depois na Galeria.
   */
  gravar(opcoes: { separadas?: boolean } = {}): string {
    const { mime } = formatoDeGravacao(m => MediaRecorder.isTypeSupported(m));
    const stream = this.canvas.captureStream(30);
    for (const t of this.destino.stream.getAudioTracks()) stream.addTrack(t);
    const rec = new MediaRecorder(stream, { mimeType: mime || undefined, videoBitsPerSecond: 8_000_000, audioBitsPerSecond: 192_000, ...QUADRO_CHAVE });
    this.partes = [];
    this.ultimoTimecode = -1;
    rec.ondataavailable = ev => {
      if (ev.data.size) { this.partes.push(ev.data); this.ultimoTimecode = ev.timecode; }
    };
    rec.start(1000);
    this.gravador = rec;
    this.separados.clear();
    this.gravadoresAudio.clear();
    this.trilhasProntas = [];
    this.mime = mime;
    this.gravandoDesde = Date.now();
    for (const id of this.audioSeparados.keys()) this.gravarTrilha(id);
    if (opcoes.separadas) {
      for (const f of this.fontes.values()) {
        const fluxo = f.video.srcObject;
        if (!(fluxo instanceof MediaStream) || !fluxo.getVideoTracks().length) continue;
        try {
          const sep = new MediaRecorder(fluxo, { mimeType: mime || undefined, videoBitsPerSecond: 5_000_000, audioBitsPerSecond: 160_000, ...QUADRO_CHAVE });
          const item = { rec: sep, partes: [] as Blob[] };
          sep.ondataavailable = ev => { if (ev.data.size) item.partes.push(ev.data); };
          sep.start(1000);
          this.separados.set(f.id, item);
        } catch { /* sem a câmera separada; o programa grava assim mesmo */ }
      }
    }
    void this.audio.resume();
    return rec.mimeType || mime;
  }

  async parar(): Promise<{ blob: Blob; duracao: number; separadas: { id: string; blob: Blob }[]; separadasAudio: TrilhaGravada[] }> {
    const rec = this.gravador;
    if (!rec) throw new Error("Não está gravando.");
    const parando = [...this.separados.entries()].map(([id, s]) => new Promise<{ id: string; blob: Blob }>(ok => {
      s.rec.onstop = () => ok({ id, blob: new Blob(s.partes, { type: s.rec.mimeType || "video/webm" }) });
      if (s.rec.state === "inactive") s.rec.onstop(new Event("stop")); else s.rec.stop();
    }));
    const parandoAudio = [...this.gravadoresAudio.values()].map(g => this.pararTrilha(g));
    const pararEm = Date.now();
    try {
      await new Promise<void>((ok, erro) => {
        rec.onstop = () => ok();
        rec.onerror = () => erro(new Error("O gravador não conseguiu finalizar o vídeo."));
        if (rec.state === "inactive") ok();
        else rec.stop();
      });
      const separadas = (await Promise.all(parando)).filter(s => s.blob.size > 0);
      const separadasAudio = [...this.trilhasProntas, ...(await Promise.all(parandoAudio))].filter(s => s.blob.size > 0);
      const duracao = (pararEm - (this.gravandoDesde ?? pararEm)) / 1000;
      const original = new Blob(this.partes, { type: rec.mimeType || "video/webm" });
      const blob = tempoContinuoParaWebm(duracao, this.ultimoTimecode)
        ? await completarDuracaoWebm(original, duracao).catch(() => original) : original;
      return { blob, duracao, separadas, separadasAudio };
    } finally {
      this.trilhasProntas = [];
      this.separados.clear();
      this.gravadoresAudio.clear();
      rec.stream.getVideoTracks().forEach(t => t.stop());
      this.partes = [];
      this.gravador = null;
      this.gravandoDesde = null;
    }
  }

  get gravando() { return !!this.gravador; }

  /** Drumcam v5: segura a gravação enquanto o editor pula de um trecho para o outro (o vídeo final não congela). */
  pausarGravacao() { if (this.gravador?.state === "recording") this.gravador.pause(); }
  retomarGravacao() { if (this.gravador?.state === "paused") this.gravador.resume(); }

  /** Miniatura do programa agora (para a galeria). */
  miniatura(largura = 320): string {
    const c = document.createElement("canvas");
    c.width = largura;
    c.height = Math.round(largura * this.canvas.height / this.canvas.width);
    c.getContext("2d")!.drawImage(this.canvas, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.7);
  }

  fechar() {
    cancelAnimationFrame(this.quadro);
    if (this.timer) clearTimeout(this.timer);
    if (this.gravador && this.gravador.state !== "inactive") this.gravador.stop();
    for (const s of this.separados.values()) if (s.rec.state === "recording") s.rec.stop();
    for (const s of this.gravadoresAudio.values()) if (s.rec.state === "recording") s.rec.stop();
    for (const id of [...this.fontes.keys()]) this.remover(id);
    void this.audio.close();
  }
}
