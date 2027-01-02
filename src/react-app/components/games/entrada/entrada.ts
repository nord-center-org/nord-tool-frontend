import { adaptadorCarregado, CHAVE_GAMEPAD_NORD } from "./clienteGamepad";
import { teclaDaInterface } from "./tecladoInterface";
import { atualizarHubLocal,hubLocal,indiceVinculado,combinarEntradaP1,type ModoP1 } from "./distribuicaoLocal";
import { DIRECOES, type Direcao, type Entrada } from "@/react-app/utils/games/bombas";
import { aoMudarConfig, carregarConfig, lerPad, mapaDeTeclas, type AcaoControle, type ConfigControles, type LeituraGamepad } from "@/react-app/utils/games/configControles";

/**
 * Entrada unificada dos jogos: teclado (teclas remapeáveis nas preferências), o controle virtual de toque e o controle
 * de videogame (gamepad). Tudo se soma no mesmo estado.
 */
export interface EstadoControle { direcao: Direcao | null; a: boolean; b: boolean; pausa: boolean; eixoX?: number; eixoY?: number }

const vazio = (): EstadoControle => ({ direcao: null, a: false, b: false, pausa: false });

/** Gamepads conectados agora (índice e nome), na ordem do navegador. */
export function gamepadsConectados(): { indice: number; nome: string }[] {
  try {
    return Array.from(navigator.getGamepads?.() ?? [])
      .filter((p): p is Gamepad => !!p && p.connected && (p.buttons.length > 0 || p.axes.length > 0))
      .map(p => ({ indice: p.index, nome: p.id.replace(/\s*\(.*\)\s*$/, "").slice(0, 40) || `Controle ${p.index + 1}` }));
  } catch {
    return [];
  }
}

/** Identificação única do P1 para o lobby e a partida. */
export function gamepadDoP1(excluidos: readonly number[] = []): number | null {
    try {
      const pads = Array.from(navigator.getGamepads?.() ?? []).filter((p): p is Gamepad =>
        !!p?.connected && !excluidos.includes(p.index) && (p.buttons.length > 0 || p.axes.length > 0));
      let escolha = "";
      try { escolha = localStorage.getItem(CHAVE_GAMEPAD_NORD) ?? ""; } catch { /* modo privado */ }
      return (adaptadorCarregado()?.selecionarGamepad(pads, escolha).pad ?? pads.find(p => p.mapping === "standard") ?? pads[0])?.index ?? null;
    } catch { return null; }
}

/** Lê um gamepad pelo índice (null se não estiver conectado). */
export function lerGamepad(indice: number, cfg: ConfigControles = carregarConfig()): LeituraGamepad | null {
  try {
    const p = navigator.getGamepads?.()[indice];
    if (!p?.connected) return null;
    const a = adaptadorCarregado();
    if (!a) return lerPad(p, cfg);
    const perfil = a.perfilGamepad(p);
    const [x, y] = a.eixosDoPad(p, perfil);
    return lerPad({ buttons: p.buttons, axes: [x,y] }, { ...cfg, zonaMorta: perfil.zona });
  } catch {
    return null;
  }
}

export class Controles {
  private apertadas = new Map<string, number>();
  private teclasDaInterface = new Set<string>();
  /** Botões tocados desde a última leitura: um toque rápido (apertar e soltar entre dois passos) não se perde. */
  private tocados = new Set<"a" | "b" | "pausa">();
  /** Direção tocada desde a última leitura (puzzles contam cada toque na seta, mesmo se soltar antes do passo). */
  private direcaoTocada: Direcao | null = null;
  private direcaoToqueTocada: Direcao | null = null;
  private vetorTocado: { eixoX: number; eixoY: number } | null = null;
  private ordem = 0;
  private cfg: ConfigControles = carregarConfig();
  private teclas = mapaDeTeclas(this.cfg);
  private pararDeOuvir: (() => void) | null = null;
  /** Último estado do gamepad (para o toque rápido nos botões dele também contar). */
  private padAntes: LeituraGamepad | null = null;
  private ultimaConexaoPad:string|null|undefined=undefined;
  private padAteSoltar=false;
  /** Estado do controle virtual (toque), somado ao teclado. */
  virtual: EstadoControle = vazio();
  /**
   * Qual gamepad também comanda este controle: "auto" = o primeiro conectado que não for de outro jogador;
   * um número = aquele; null = nenhum.
   */
  gamepad: number | "auto" | null = "auto";
  /** Gamepads que já são de outros jogadores (não usar no "auto"). */
  gamepadsDeOutros: number[] = [];

  private aoApertar = (e: KeyboardEvent) => {
    const acao = this.teclas.get(e.code);
    if (!acao) return;
    if (teclaDaInterface(e)) {
      this.apertadas.delete(e.code);
      this.teclasDaInterface.add(e.code);
      return;
    }
    // Uma ativação de UI mantida ao mudar o foco não se converte em ação de jogo.
    if (this.teclasDaInterface.has(e.code)) {
      if (e.repeat) return;
      // Um keyup pode ser consumido por um controle filho; nova pressão genuína é livre.
      this.teclasDaInterface.delete(e.code);
    }
    e.preventDefault();
    if ((acao === "a" || acao === "b" || acao === "pausa") && !e.repeat) this.tocados.add(acao);
    else if (!e.repeat && acao !== "a" && acao !== "b" && acao !== "pausa") this.direcaoTocada = acao;
    if (!this.apertadas.has(e.code)) this.apertadas.set(e.code, ++this.ordem);
  };
  private aoSoltar = (e: KeyboardEvent) => { this.teclasDaInterface.delete(e.code); this.apertadas.delete(e.code); };
  private aoSair = () => { this.teclasDaInterface.clear(); this.apertadas.clear(); this.virtual = vazio(); this.tocados.clear(); this.direcaoTocada = null; this.direcaoToqueTocada = null; this.vetorTocado = null; };

  get config(): ConfigControles { return this.cfg; }

  /** Toque de botão vindo do controle virtual (não se perde mesmo se soltar antes do próximo passo). */
  tocar(acao: "a" | "b" | "pausa") {
    this.tocados.add(acao);
  }

  /** Toque no direcional do controle virtual. */
  tocarDirecao(d: Direcao) {
    this.direcaoToqueTocada = d;
  }
  tocarVetor(eixoX: number, eixoY: number) { this.vetorTocado = { eixoX, eixoY }; }
  /** Analógico solto é neutro imediatamente; setas digitais preservam toque rápido. */
  soltarAnalogico() { this.direcaoToqueTocada = null; this.vetorTocado = null; this.virtual.direcao = null; this.virtual.eixoX = this.virtual.eixoY = 0; }

  ligar() {
    window.addEventListener("keydown", this.aoApertar);
    window.addEventListener("keyup", this.aoSoltar);
    window.addEventListener("blur", this.aoSair);
    this.pararDeOuvir = aoMudarConfig(c => { this.cfg = c; this.teclas = mapaDeTeclas(c); this.apertadas.clear(); });
  }

  desligar() {
    window.removeEventListener("keydown", this.aoApertar);
    window.removeEventListener("keyup", this.aoSoltar);
    window.removeEventListener("blur", this.aoSair);
    this.pararDeOuvir?.();
    this.pararDeOuvir = null;
  }

  private indiceDoGamepad(): number | null {
    if (this.gamepad === null) return null;
    if (typeof this.gamepad === "number") return this.gamepad;
    const livres = hubLocal.conectados().filter(p => !p.pendente && !this.gamepadsDeOutros.includes(p.index));
    const preferido = gamepadDoP1(this.gamepadsDeOutros);
    return (livres.find(p => p.index === preferido) ?? livres[0])?.index ?? null;
  }

  /** A última direção apertada vence (permite trocar de direção sem soltar a anterior). */
  ler(usarTecladoToque = true): EstadoControle {
    const s = vazio();
    let tecladoX = 0, tecladoY = 0;
    let maisRecente = -1;
    for (const [tecla, ordem] of this.apertadas) {
      const acao = this.teclas.get(tecla) as AcaoControle | undefined;
      if (!acao) continue;
      if (acao === "a" || acao === "b" || acao === "pausa") s[acao] = true;
      else {
        tecladoX += DIRECOES[acao][0]; tecladoY += DIRECOES[acao][1];
        if (ordem > maisRecente) { s.direcao = acao; maisRecente = ordem; }
      }
    }
    for (const t of this.tocados) s[t] = true;
    this.tocados.clear();
    if (!s.direcao && !this.virtual.direcao) s.direcao = this.direcaoTocada ?? this.direcaoToqueTocada;
    this.direcaoTocada = null; this.direcaoToqueTocada = null;
    if (this.gamepad === "auto") atualizarHubLocal();
    const indice = this.indiceDoGamepad();
    let pad = indice === null ? null : lerGamepad(indice, this.cfg);
    const conexao = indice === null ? null : hubLocal.conexaoDoIndice(indice) ?? "indice:" + indice;
    if (this.ultimaConexaoPad !== conexao) {
      if (this.ultimaConexaoPad !== undefined || (pad && estadoPadAtivo(pad))) this.padAteSoltar = true;
      this.padAntes = null; this.ultimaConexaoPad = conexao;
    }
    if(this.padAteSoltar){if(pad&&!estadoPadAtivo(pad))this.padAteSoltar=false;else pad=null;}
    // Pausa do gamepad conta só na borda (apertou agora), para não pausar e despausar sem parar.
    const pausaPad = !!pad?.pausa && !this.padAntes?.pausa;
    this.padAntes = pad;
    if(!usarTecladoToque){
      this.vetorTocado=null;
      return {direcao:pad?.direcao??null,eixoX:pad?.eixoX??0,eixoY:pad?.eixoY??0,a:!!pad?.a,b:!!pad?.b,pausa:pausaPad};
    }
    const direcao = this.virtual.direcao ?? s.direcao ?? pad?.direcao ?? null;
    const v = this.virtual.direcao ? { eixoX: this.virtual.eixoX ?? DIRECOES[this.virtual.direcao][0], eixoY: this.virtual.eixoY ?? DIRECOES[this.virtual.direcao][1] }
      : maisRecente < 0 && this.vetorTocado ? this.vetorTocado
      : s.direcao ? { eixoX: Math.sign(tecladoX) || DIRECOES[s.direcao][0], eixoY: Math.sign(tecladoY) || DIRECOES[s.direcao][1] }
        : pad?.direcao ? { eixoX: pad.eixoX ?? DIRECOES[pad.direcao][0], eixoY: pad.eixoY ?? DIRECOES[pad.direcao][1] }
          : this.vetorTocado ?? { eixoX: 0, eixoY: 0 };
    this.vetorTocado = null;
    return {
      direcao, ...v,
      a: s.a || this.virtual.a || !!pad?.a,
      b: s.b || this.virtual.b || !!pad?.b,
      pausa: s.pausa || this.virtual.pausa || pausaPad,
    };
  }
}

function estadoPadAtivo(p:LeituraGamepad){return !!(p.direcao||p.a||p.b||p.pausa||p.eixoX||p.eixoY);}

/**
 * Leitor de um gamepad que é de um jogador próprio (2º, 3º… controle na mesma tela). A pausa conta só na borda.
 */
export class LeitorGamepad {
  private antes: LeituraGamepad | null = null;
  private anterior:string|null|undefined;
  private ateSoltar=false;
  constructor(readonly indice: number) {}
  ler(indice:number|null=this.indice): EstadoControle {
    let p = indice===null?null:lerGamepad(indice);
    const conexao = indice === null ? null : hubLocal.conexaoDoIndice(indice) ?? "indice:" + indice;
    if (this.anterior !== conexao) {
      if (this.anterior !== undefined || (p && estadoPadAtivo(p))) this.ateSoltar = true;
      this.antes = null; this.anterior = conexao;
    }
    if(this.ateSoltar){if(p&&!estadoPadAtivo(p))this.ateSoltar=false;else p=null;}
    const pausa = !!p?.pausa && !this.antes?.pausa;
    this.antes = p;
    const d = p?.direcao ? DIRECOES[p.direcao] : [0, 0];
    return { direcao: p?.direcao ?? null, a: !!p?.a, b: !!p?.b, pausa, eixoX: p?.eixoX ?? d[0], eixoY: p?.eixoY ?? d[1] };
  }
}

/** Celular ou tablet sem teclado: mostra os controles virtuais. */
export const telaDeToque = () => typeof window !== "undefined" && (
  (window.matchMedia?.("(pointer: coarse)").matches ?? false) || ((navigator.maxTouchPoints ?? 0) > 0 && !(window.matchMedia?.("(pointer: fine)").matches ?? false))
);

/** Mostra o controle na tela? Segue a preferência (automático = só em tela de toque). */
export const mostrarControleNaTela = (cfg: ConfigControles = carregarConfig()) =>
  cfg.naTela === "sempre" || (cfg.naTela === "auto" && telaDeToque());

/** Vibração curta quando o aparelho permite (e a preferência deixa). */
export function vibrar(ms: number | number[]) {
  try {
    if (!carregarConfigCache().vibrar) return;
    navigator.vibrate?.(ms);
  } catch {
    // sem vibração
  }
}

/** Haptic lease: only the current, confirmed controller token can receive feedback. */
export function vibrarControleVinculado(token: string | undefined, ms: number | number[]): boolean {
  if (!token || !carregarConfigCache().vibrar) return false;
  try {
    const vinculo = atualizarHubLocal().find(p => p.token === token && !p.pendente);
    if (!vinculo) return false;
    const p = navigator.getGamepads?.()[vinculo.index];
    if (!p?.connected || p.id !== vinculo.id || hubLocal.tokenDoIndice(p.index) !== token) return false;
    const actuator = p.vibrationActuator;
    if (!actuator || typeof actuator.playEffect !== "function") return false;
    const duracao = Math.min(500, (Array.isArray(ms) ? ms : [ms]).reduce((t, n) => t + (Number.isFinite(n) ? Math.max(0, n) : 0), 0));
    if (duracao === 0) return false;
    void actuator.playEffect("dual-rumble", { duration: duracao, startDelay: 0, weakMagnitude: .35, strongMagnitude: .65 }).catch(() => {});
    return true;
  } catch { return false; }
}

export function vibrarVagaLocal(vaga: OrigemVaga | undefined, local: boolean, ms: number | number[]) {
  if (!vaga || vaga.bot || vaga.controle !== undefined) return;
  const token = vaga.gamepadToken ?? vaga.gamepadPrincipal;
  if (vibrarControleVinculado(token, ms)) return;
  // A phone is never used to vibrate on behalf of a different physical player.
  if (local && vaga.gamepad === undefined) vibrar(ms);
}

let cache: ConfigControles | null = null;
aoMudarConfig(c => { cache = c; });
export function carregarConfigCache(): ConfigControles {
  if (!cache) cache = carregarConfig();
  return cache;
}

/** O mínimo de uma vaga para saber de onde vem a entrada dela. */
export interface OrigemVaga { bot: unknown; controle?: number; gamepad?: number; gamepadToken?:string; gamepadPrincipal?:string; gamepadCompartilhado?:string; modoP1?:ModoP1 }
interface RemotasLeitura { ler(vaga: number): { x: Direcao | null; a: boolean; b: boolean; p: boolean; eixoX?: number; eixoY?: number; domino?: Entrada["domino"] } }

/**
 * Lê a entrada de todas as vagas num passo: quem joga na tela (teclado, toque e o 1º gamepad livre), quem tem um
 * gamepad próprio, os celulares da sala e os bots (vazio). Também diz se alguém apertou pausa.
 */
export class LeitorDaPartida {
  private pads = new Map<number, LeitorGamepad>();
  private locaisAteSoltar = false;
  private padCompartilhado=new LeitorGamepad(-1);
  private tokensLegados=new Map<number,string|null>();
  constructor(private vagas: OrigemVaga[], private controles: Controles, private local: number) {
    atualizarHubLocal();
    vagas.forEach((v,i)=>{if(v.gamepad!==undefined&&!v.bot&&!v.gamepadToken)this.tokensLegados.set(i,hubLocal.tokenDoIndice(v.gamepad));});
  }
  private indiceExtra(v:OrigemVaga,i:number):number|null{
    if(v.gamepadToken)return indiceVinculado(v.gamepadToken,undefined);
    if(v.gamepad===undefined)return null;
    // Vaga legada recebe token uma vez; índice reutilizado jamais assume a vaga.
    if(!this.tokensLegados.has(i))this.tokensLegados.set(i,hubLocal.tokenDoIndice(v.gamepad));
    const token=this.tokensLegados.get(i);
    return token?indiceVinculado(token,undefined):null;
  }

  ler(remotas?: RemotasLeitura, suspenderLocais = false): { entradas: Entrada[]; pausa: boolean; inicios: number[] } {
    const conectados=atualizarHubLocal();
    const indices=this.vagas.map((v,i)=>v.bot||v.controle!==undefined?null:this.indiceExtra(v,i));
    const outros=indices.filter((i):i is number=>i!==null);
    this.controles.gamepadsDeOutros=outros;
    const principal=this.vagas[this.local];
    if(principal&&!principal.bot&&principal.controle===undefined){
      if(!principal.gamepadPrincipal&&principal.modoP1!=="teclado"&&principal.modoP1!=="controle"&&principal.modoP1!=="compartilhado"){
        const preferido=gamepadDoP1(outros);
        const livre=conectados.find(p=>!p.pendente&&p.index===preferido&&!outros.includes(p.index))??conectados.find(p=>!p.pendente&&!outros.includes(p.index));
        if(livre)principal.gamepadPrincipal=livre.token;
      }
      const indice=indiceVinculado(principal.gamepadPrincipal,undefined);
      this.controles.gamepad=principal.modoP1!=="teclado"&&indice!==null&&!outros.includes(indice)?indice:null;
    }else this.controles.gamepad=null;
    let c = this.controles.ler(principal?.modoP1!=="controle");
    const segundo=principal?.modoP1==="compartilhado"&&principal.controle===undefined&&!principal.bot&&principal.gamepadCompartilhado!==principal.gamepadPrincipal
      ?indiceVinculado(principal.gamepadCompartilhado,undefined):null;
    const outroPad=this.padCompartilhado.ler(segundo!==null&&!outros.includes(segundo)&&segundo!==this.controles.gamepad?segundo:null);
    if(segundo!==null)c=combinarEntradaP1(c,outroPad);
    if(suspenderLocais)this.locaisAteSoltar=true;
    const bloqueio=this.locaisAteSoltar;
    const ativo=(p:EstadoControle)=>!!(p.direcao||p.a||p.b||p.pausa||p.eixoX||p.eixoY);
    let algumLocalAtivo=ativo(c);
    let pausa = !bloqueio && c.pausa;
    const inicios: number[] = !bloqueio && c.pausa && this.local >= 0 ? [this.local] : [];
    const entradas = this.vagas.map((v, i) => {
      if (v.bot) return { direcao: null, a: false, b: false };
      if (v.controle !== undefined) {
        const r = remotas?.ler(v.controle);
        if (!r) return { direcao: null, a: false, b: false };
        pausa ||= r.p;
        if (r.p) inicios.push(i);
        return { direcao: r.x, a: r.a, b: r.b, eixoX: r.eixoX, eixoY: r.eixoY, ...(r.domino ? { domino: r.domino } : {}) };
      }
      if (v.gamepad !== undefined && !this.pads.has(i)) this.pads.set(i, new LeitorGamepad(v.gamepad));
      const pad = this.pads.get(i);
      if (pad) {
        const p = pad.ler(indices[i]);
        algumLocalAtivo ||= ativo(p);
        if (bloqueio) return {direcao:null,a:false,b:false,eixoX:0,eixoY:0};
        pausa ||= p.pausa;
        if (p.pausa) inicios.push(i);
        return { direcao: p.direcao, a: p.a, b: p.b, eixoX: p.eixoX, eixoY: p.eixoY };
      }
      return i === this.local && !bloqueio ? { direcao: c.direcao, a: c.a, b: c.b, eixoX: c.eixoX, eixoY: c.eixoY } : { direcao: null, a: false, b: false };
    });
    if(!suspenderLocais&&!algumLocalAtivo)this.locaisAteSoltar=false;
    return { entradas, pausa, inicios };
  }
}
