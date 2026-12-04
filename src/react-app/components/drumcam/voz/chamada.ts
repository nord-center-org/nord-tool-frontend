import { ICE_SERVERS } from "@/react-app/utils/drumcamAoVivo";
import {
  LIMIAR_FALA, esperaDaTentativa, lerMensagemSala, mudancasDaMalha, nivelRms, quemOferece,
  type ParticipanteSala, type SinalVoz,
} from "@/react-app/utils/salaDeVoz";
import { observarFaixaDoEstudio, publicarParticipantes } from "./ponteAudio";

export interface IngressoVoz { codigo: string; bilhete: string }
export type EstadoChamada = "desconectado" | "pedindo microfone" | "conectando" | "conectado" | "reconectando";

/** Como a chamada fala com o servidor (injetado para não amarrar a classe ao cliente HTTP). */
export interface ServidorVoz {
  /** Novo bilhete para voltar à sala com o mesmo participante; erro com `status` 404 = a sala acabou. */
  reentrar: (codigo: string, retomar: string) => Promise<IngressoVoz>;
  /** URL do WebSocket com o bilhete. */
  urlDoSocket: (bilhete: string) => string;
}

interface Par {
  pc: RTCPeerConnection;
  /** Tudo o que mexe no par passa por aqui, em ordem (oferta antes dos candidatos que vierem atrás dela). */
  fila: Promise<void>;
  candidatos: RTCIceCandidateInit[];
  envio: MediaStreamAudioDestinationNode;
  mic: MediaStreamAudioSourceNode;
  estudio: MediaStreamAudioSourceNode | null;
  recebido: { stream: MediaStream; el: HTMLAudioElement; fonte: MediaStreamAudioSourceNode; ganho: GainNode; analise: AnalyserNode } | null;
}

/**
 * Drumcam v8 — uma chamada da Sala de Voz: microfone, WebSocket de sinalização e a malha WebRTC (um par por
 * participante). Cai a conexão com o servidor, volta sozinha com o mesmo participante (`retomar`); a sala acabou,
 * encerra. O áudio de cada um chega separado: volume por pessoa aqui e trilha por pessoa na gravação do Estúdio.
 */
export class ChamadaDeVoz {
  estado: EstadoChamada = "desconectado";
  codigo = "";
  eu = "";
  participantes: ParticipanteSala[] = [];
  falando: Record<string, boolean> = {};
  erro: string | null = null;
  mutado = false;
  ensurdecido = false;
  volumes: Record<string, number> = {};

  private ws: WebSocket | null = null;
  private microfone: MediaStream | null = null;
  private ctx: AudioContext | null = null;
  private analiseMic: AnalyserNode | null = null;
  private pares = new Map<string, Par>();
  private estudio: MediaStream | null = null;
  private tirarEstudio: (() => void) | null = null;
  private medidor: ReturnType<typeof setInterval> | undefined;
  private espera: ReturnType<typeof setTimeout> | undefined;
  private tentativa = 0;
  private saindo = false;
  /** Voltou de uma queda: a próxima lista refaz a malha inteira (os outros já desligaram de nós). */
  private refazerMalha = false;
  private ouvintes = new Set<() => void>();

  constructor(private readonly servidor: ServidorVoz, private readonly nome: string) {}

  aoMudar(f: () => void) { this.ouvintes.add(f); return () => { this.ouvintes.delete(f); }; }
  private mudou() { for (const f of this.ouvintes) f(); }

  /** Pega o microfone e entra na sala com o bilhete. */
  async entrar(ingresso: IngressoVoz) {
    this.saindo = false;
    this.erro = null;
    this.codigo = ingresso.codigo;
    this.estado = "pedindo microfone";
    this.mudou();
    try {
      this.microfone = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false });
    } catch {
      this.estado = "desconectado";
      this.erro = "Sem acesso ao microfone. Libere o microfone para o NordTool e tente de novo.";
      this.mudou();
      throw new Error(this.erro);
    }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC();
    void this.ctx.resume();
    this.analiseMic = this.ctx.createAnalyser();
    this.analiseMic.fftSize = 512;
    this.ctx.createMediaStreamSource(this.microfone).connect(this.analiseMic);
    this.aplicarMudo();
    this.tirarEstudio = observarFaixaDoEstudio(stream => this.trocarEstudio(stream));
    this.medidor = setInterval(() => this.medir(), 120);
    this.abrir(ingresso.bilhete);
  }

  private abrir(bilhete: string) {
    this.estado = this.tentativa > 0 ? "reconectando" : "conectando";
    this.refazerMalha = this.tentativa > 0;
    this.mudou();
    const ws = new WebSocket(this.servidor.urlDoSocket(bilhete));
    this.ws = ws;
    ws.onopen = () => { if (this.ws === ws) { this.estado = "conectado"; this.mudou(); } };
    ws.onmessage = ev => { if (this.ws === ws) this.receber(String(ev.data)); };
    ws.onclose = () => { if (this.ws === ws) this.caiu(); };
  }

  /** Caiu a conexão com o servidor: tenta voltar com o mesmo participante, esperando um pouco mais a cada vez. */
  private caiu() {
    this.ws = null;
    if (this.saindo) return;
    const espera = esperaDaTentativa(this.tentativa);
    if (espera === null || !this.eu) {
      this.erro = this.erro ?? "Não deu para voltar à sala. Entre de novo pela lista de salas.";
      this.encerrar();
      return;
    }
    this.estado = "reconectando";
    this.mudou();
    this.tentativa++;
    this.espera = setTimeout(() => {
      void this.servidor.reentrar(this.codigo, this.eu).then(
        ingresso => { if (!this.saindo) this.abrir(ingresso.bilhete); },
        (e: unknown) => {
          if (this.saindo) return;
          if ((e as { status?: number }).status === 404) { this.erro = "A sala foi encerrada."; this.encerrar(); return; }
          this.caiu();
        },
      );
    }, espera);
  }

  private receber(texto: string) {
    const m = lerMensagemSala(texto);
    if (!m) return;
    if (m.t === "erro") { this.erro = m.mensagem; this.mudou(); return; }
    if (m.t === "roster") {
      this.tentativa = 0;
      if (this.refazerMalha || (this.eu && this.eu !== m.eu)) this.fecharPares();
      this.refazerMalha = false;
      this.eu = m.eu;
      this.participantes = m.participantes;
      const { ligar, desligar } = mudancasDaMalha(m.eu, m.participantes, this.pares.keys());
      for (const id of desligar) this.fecharPar(id);
      for (const id of ligar) this.criarPar(id, quemOferece(m.eu, id));
      this.publicar();
      this.mudou();
      return;
    }
    const id = m.de;
    const par = this.pares.get(id) ?? this.criarPar(id, false);
    if (par) par.fila = par.fila.then(() => this.aplicarSinal(par, id, m.dados)).catch(() => undefined);
  }

  private async aplicarSinal(par: Par, id: string, dados: SinalVoz) {
    const pc = par.pc;
    if (dados.tipo === "ice") {
      if (pc.remoteDescription) await pc.addIceCandidate(dados.candidato).catch(() => undefined);
      else par.candidatos.push(dados.candidato);
      return;
    }
    if (dados.tipo === "oferta") {
      // Oferta nova num par que já estava ligado: o outro lado recomeçou; recomeça aqui também.
      if (pc.signalingState !== "stable" || pc.remoteDescription) {
        this.fecharPar(id);
        const novo = this.criarPar(id, false);
        if (novo) novo.fila = novo.fila.then(() => this.aplicarSinal(novo, id, dados)).catch(() => undefined);
        return;
      }
      await pc.setRemoteDescription({ type: "offer", sdp: dados.sdp });
      for (const c of par.candidatos.splice(0)) await pc.addIceCandidate(c).catch(() => undefined);
      const resposta = await pc.createAnswer();
      await pc.setLocalDescription(resposta);
      this.enviar({ t: "sinal", para: id, dados: { tipo: "resposta", sdp: pc.localDescription?.sdp ?? resposta.sdp ?? "" } });
      return;
    }
    if (pc.signalingState !== "have-local-offer") return;
    await pc.setRemoteDescription({ type: "answer", sdp: dados.sdp });
    for (const c of par.candidatos.splice(0)) await pc.addIceCandidate(c).catch(() => undefined);
  }

  private criarPar(id: string, oferecer: boolean): Par | null {
    const ctx = this.ctx, microfone = this.microfone;
    if (!ctx || !microfone || this.pares.has(id)) return this.pares.get(id) ?? null;
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    // O que vai para cada um: o microfone e, com o Estúdio aberto, a mistura dele (nunca o áudio dos outros).
    const envio = ctx.createMediaStreamDestination();
    const mic = ctx.createMediaStreamSource(microfone);
    mic.connect(envio);
    const estudio = this.estudio ? ctx.createMediaStreamSource(this.estudio) : null;
    estudio?.connect(envio);
    const par: Par = { pc, fila: Promise.resolve(), candidatos: [], envio, mic, estudio, recebido: null };
    this.pares.set(id, par);
    pc.addTrack(envio.stream.getAudioTracks()[0], envio.stream);
    pc.onicecandidate = e => { if (e.candidate) this.enviar({ t: "sinal", para: id, dados: { tipo: "ice", candidato: e.candidate.toJSON() } }); };
    pc.ontrack = e => this.receberAudio(id, par, e.streams[0] ?? new MediaStream([e.track]));
    pc.onconnectionstatechange = () => {
      // Falhou a ligação direta: quem oferece tenta de novo com ICE restart; o outro lado espera a oferta nova.
      if (pc.connectionState === "failed" && this.pares.get(id) === par && quemOferece(this.eu, id)) {
        par.fila = par.fila.then(() => this.oferecer(par, id, true)).catch(() => undefined);
      }
    };
    if (oferecer) par.fila = par.fila.then(() => this.oferecer(par, id, false)).catch(() => undefined);
    return par;
  }

  private async oferecer(par: Par, id: string, reiniciar: boolean) {
    const oferta = await par.pc.createOffer({ iceRestart: reiniciar });
    await par.pc.setLocalDescription(oferta);
    this.enviar({ t: "sinal", para: id, dados: { tipo: "oferta", sdp: par.pc.localDescription?.sdp ?? oferta.sdp ?? "" } });
  }

  private receberAudio(id: string, par: Par, stream: MediaStream) {
    const ctx = this.ctx;
    if (!ctx || par.recebido?.stream === stream) return;
    this.desligarRecebido(par);
    // O Chrome só passa o áudio do WebRTC para o Web Audio se o stream também estiver num elemento de mídia (mudo).
    const el = new Audio();
    el.muted = true;
    el.srcObject = stream;
    void el.play().catch(() => undefined);
    const fonte = ctx.createMediaStreamSource(stream);
    const ganho = ctx.createGain();
    const analise = ctx.createAnalyser();
    analise.fftSize = 512;
    ganho.gain.value = this.ensurdecido ? 0 : this.volumes[id] ?? 1;
    fonte.connect(ganho).connect(ctx.destination);
    fonte.connect(analise);
    par.recebido = { stream, el, fonte, ganho, analise };
    this.publicar();
  }

  private desligarRecebido(par: Par) {
    const r = par.recebido;
    if (!r) return;
    r.fonte.disconnect(); r.ganho.disconnect(); r.analise.disconnect();
    r.el.pause(); r.el.srcObject = null;
    par.recebido = null;
  }

  private fecharPar(id: string) {
    const par = this.pares.get(id);
    if (!par) return;
    this.pares.delete(id);
    par.pc.onconnectionstatechange = null;
    par.pc.close();
    par.mic.disconnect(); par.estudio?.disconnect(); par.envio.disconnect();
    this.desligarRecebido(par);
    delete this.falando[id];
    this.publicar();
  }

  private fecharPares() { for (const id of [...this.pares.keys()]) this.fecharPar(id); }

  private trocarEstudio(stream: MediaStream | null) {
    this.estudio = stream;
    const ctx = this.ctx;
    for (const par of this.pares.values()) {
      par.estudio?.disconnect();
      par.estudio = stream && ctx ? ctx.createMediaStreamSource(stream) : null;
      par.estudio?.connect(par.envio);
    }
  }

  /** Avisa o Estúdio quem está na call (o áudio de cada um e o próprio microfone), para gravar em trilhas. */
  private publicar() {
    const lista = [];
    if (this.microfone && this.eu) lista.push({ id: this.eu, nome: `${this.nome} (você)`, stream: this.microfone });
    for (const [id, par] of this.pares) {
      if (!par.recebido) continue;
      lista.push({ id, nome: this.participantes.find(p => p.id === id)?.nome ?? "Participante", stream: par.recebido.stream });
    }
    publicarParticipantes(lista);
  }

  private medir() {
    const novos: Record<string, boolean> = {};
    const buf = new Float32Array(512);
    if (this.analiseMic && this.eu && !this.mutado) {
      this.analiseMic.getFloatTimeDomainData(buf);
      novos[this.eu] = nivelRms(buf) > LIMIAR_FALA;
    }
    for (const [id, par] of this.pares) {
      if (!par.recebido) continue;
      par.recebido.analise.getFloatTimeDomainData(buf);
      novos[id] = nivelRms(buf) > LIMIAR_FALA;
    }
    const antes = this.falando;
    const mudou = Object.keys({ ...antes, ...novos }).some(k => !!antes[k] !== !!novos[k]);
    this.falando = novos;
    if (mudou) this.mudou();
  }

  private enviar(m: unknown) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(m));
  }

  private aplicarMudo() { this.microfone?.getAudioTracks().forEach(t => { t.enabled = !this.mutado; }); }

  mutar(sim: boolean) { this.mutado = sim; this.aplicarMudo(); this.mudou(); }

  /** Ensurdecer: não ouve ninguém (e, como no Discord, também fica mudo enquanto isso). */
  ensurdecer(sim: boolean) {
    this.ensurdecido = sim;
    this.aplicarGanhos();
    this.aplicarMudo();
    if (sim) this.microfone?.getAudioTracks().forEach(t => { t.enabled = false; });
    this.mudou();
  }

  volume(id: string, valor: number) {
    this.volumes = { ...this.volumes, [id]: valor };
    this.aplicarGanhos();
    this.mudou();
  }

  private aplicarGanhos() {
    const agora = this.ctx?.currentTime ?? 0;
    for (const [id, par] of this.pares) par.recebido?.ganho.gain.setTargetAtTime(this.ensurdecido ? 0 : this.volumes[id] ?? 1, agora, 0.02);
  }

  /** Sai da sala de vez (avisa o servidor, que tira da lista na hora). */
  sair() {
    this.enviar({ t: "sair" });
    this.encerrar();
  }

  private encerrar() {
    this.saindo = true;
    if (this.espera) clearTimeout(this.espera);
    if (this.medidor) clearInterval(this.medidor);
    const ws = this.ws;
    this.ws = null;
    ws?.close();
    this.fecharPares();
    this.tirarEstudio?.(); this.tirarEstudio = null;
    this.microfone?.getTracks().forEach(t => t.stop()); this.microfone = null;
    void this.ctx?.close(); this.ctx = null;
    this.analiseMic = null;
    publicarParticipantes([]);
    this.estado = "desconectado";
    this.eu = ""; this.codigo = ""; this.participantes = []; this.falando = {}; this.tentativa = 0;
    this.mudou();
  }
}
