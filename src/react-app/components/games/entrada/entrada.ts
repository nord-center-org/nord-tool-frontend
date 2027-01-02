import { adaptadorCarregado, CHAVE_GAMEPAD_NORD } from "./clienteGamepad";
import {AlternadorFonteEntrada,type FonteEntrada} from "@/react-app/utils/games/fonteEntrada";
import { DIRECOES, type Direcao, type Entrada } from "@/react-app/utils/games/bombas";
import { aoMudarConfig, carregarConfig, CONFIG_PADRAO, chaveConfigControles, lerPad, mapaDeTeclas, type AcaoControle, type ConfigControles, type LeituraGamepad, type ModoControle } from "@/react-app/utils/games/configControles";

/**
 * Entrada unificada dos jogos: teclado (teclas remapeáveis nas preferências), o controle virtual de toque e o controle
 * de videogame (gamepad). Tudo se soma no mesmo estado.
 */
/**
 * O Windows entrega o nome Bluetooth do controle com UTF-8 lido como Latin-1 ("GuimarÃ£es"). Desfaz isso quando
 * o texto tem essa cara; se não for o caso (ou não decodificar), devolve como veio.
 */
export function consertarAcentos(t: string): string {
  if (!/[ÃÂ][\u0080-\u00ff]/.test(t) || Array.from(t).some(c => c.charCodeAt(0) > 255)) return t;
  try { return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(t, c => c.charCodeAt(0))); } catch { return t; }
}

export interface EstadoControle { direcao: Direcao | null; a: boolean; b: boolean; pausa: boolean; eixoX?: number; eixoY?: number }

const vazio = (): EstadoControle => ({ direcao: null, a: false, b: false, pausa: false });

/** Gamepads conectados agora (índice e nome), na ordem do navegador. */
export function gamepadsConectados(): { indice: number; nome: string }[] {
  try {
    return Array.from(navigator.getGamepads?.() ?? [])
      .filter((p): p is Gamepad => !!p && p.connected && (p.buttons.length > 0 || p.axes.length > 0))
      .map(p => ({ indice: p.index, nome: consertarAcentos(p.id.replace(/\s*\(.*\)\s*$/, "")).slice(0, 40) || `Controle ${p.index + 1}` }));
  } catch {
    return [];
  }
}

/**
 * Quem é o P1 da tela: no Automático e no Gamepad, o 1º controle conectado; com Teclado, Toque ou Gamepad virtual
 * escolhidos em "Jogar com", a pessoa joga assim e todo gamepad entra como jogador a mais.
 */
export function p1UsaGamepad(): boolean {
  const modo = carregarConfigCache().modo;
  return modo === "auto" || modo === "gamepad";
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
    // A calibração do perfil vale até a pessoa escolher a própria zona morta nas preferências.
    const zonaMorta = cfg.zonaMorta !== CONFIG_PADRAO.zonaMorta ? cfg.zonaMorta : perfil.zona;
    return lerPad({ buttons: p.buttons, axes: [x,y] }, { ...cfg, zonaMorta });
  } catch {
    return null;
  }
}

export class Controles {
  private apertadas = new Map<string, number>();
  /** Botões tocados desde a última leitura: um toque rápido (apertar e soltar entre dois passos) não se perde. */
  private tocados = new Set<"a" | "b" | "pausa">();
  /** Direção tocada desde a última leitura (puzzles contam cada toque na seta, mesmo se soltar antes do passo). */
  private direcaoTocada: Direcao | null = null;
  private vetorTocado: { eixoX: number; eixoY: number } | null = null;
  private ordem = 0;
  private cfg: ConfigControles = carregarConfig();
  private teclas = mapaDeTeclas(this.cfg);
  private pararDeOuvir: (() => void) | null = null;
  /** Último estado do gamepad (para o toque rápido nos botões dele também contar). */
  private padAntes: LeituraGamepad | null = null;
  private indicePadAntes:number|null=null;
  private fonteRastreador=new AlternadorFonteEntrada(telaDeToque()?"toque":"teclado");
  get fonteEntrada():FonteEntrada{return this.fonteRastreador.fonte;}
  aoMudarFonte(f:(fonte:FonteEntrada)=>void){return this.fonteRastreador.observar(f);}
  usarToque(){this.fonteRastreador.toque();}
  private aoToqueGlobal=()=>this.usarToque();
  private aoPonteiroGlobal=(e:PointerEvent)=>{if(e.pointerType==="touch")this.usarToque();};
  private aoDesconectar=(e:GamepadEvent)=>this.fonteRastreador.desconectar(e.gamepad.index);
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
    if ((e.target as HTMLElement | null)?.closest("input, textarea, select, [data-sem-atalho]")) return;
    e.preventDefault();
    this.fonteRastreador.teclado();
    if ((acao === "a" || acao === "b" || acao === "pausa") && !e.repeat) this.tocados.add(acao);
    else if (!e.repeat && acao !== "a" && acao !== "b" && acao !== "pausa") this.direcaoTocada = acao;
    if (!this.apertadas.has(e.code)) this.apertadas.set(e.code, ++this.ordem);
  };
  private aoSoltar = (e: KeyboardEvent) => this.apertadas.delete(e.code);
  private aoSair = () => { this.apertadas.clear(); this.virtual = vazio(); this.tocados.clear(); this.direcaoTocada = null; this.vetorTocado = null; };

  get config(): ConfigControles { return this.cfg; }

  /** Toque de botão vindo do controle virtual (não se perde mesmo se soltar antes do próximo passo). */
  tocar(acao: "a" | "b" | "pausa") {
    this.tocados.add(acao);
  }

  /** Toque no direcional do controle virtual. */
  tocarDirecao(d: Direcao) {
    this.direcaoTocada = d;
  }
  tocarVetor(eixoX: number, eixoY: number) { this.vetorTocado = { eixoX, eixoY }; }

  ligar() {
    window.addEventListener("keydown", this.aoApertar);
    window.addEventListener("keyup", this.aoSoltar);
    window.addEventListener("blur", this.aoSair);
    window.addEventListener("touchstart",this.aoToqueGlobal,{passive:true,capture:true});
    window.addEventListener("pointerdown",this.aoPonteiroGlobal,true);
    window.addEventListener("gamepaddisconnected",this.aoDesconectar);
    this.pararDeOuvir = aoMudarConfig(c => { this.cfg = c; this.teclas = mapaDeTeclas(c); this.apertadas.clear(); });
  }

  desligar() {
    window.removeEventListener("keydown", this.aoApertar);
    window.removeEventListener("keyup", this.aoSoltar);
    window.removeEventListener("blur", this.aoSair);
    window.removeEventListener("touchstart",this.aoToqueGlobal,true);
    window.removeEventListener("pointerdown",this.aoPonteiroGlobal,true);
    window.removeEventListener("gamepaddisconnected",this.aoDesconectar);
    this.pararDeOuvir?.();
    this.pararDeOuvir = null;
  }

  private indiceDoGamepad(): number | null {
    if (this.gamepad === null) return null;
    // P1 no teclado, toque ou gamepad virtual (escolhido nas configurações): os gamepads ficam para os outros jogadores.
    if (this.gamepad === "auto" && !p1UsaGamepad()) return null;
    if (typeof this.gamepad === "number") return this.gamepad;
    try {
      const pads = Array.from(navigator.getGamepads?.() ?? []).filter((p): p is Gamepad =>
        !!p?.connected && !this.gamepadsDeOutros.includes(p.index) && (p.buttons.length > 0 || p.axes.length > 0));
      let escolha = "";
      try { escolha = localStorage.getItem(CHAVE_GAMEPAD_NORD) ?? ""; } catch { /* modo privado */ }
      return (adaptadorCarregado()?.selecionarGamepad(pads, escolha).pad ?? pads.find(p => p.mapping === "standard") ?? pads[0])?.index ?? null;
    } catch { return null; }
  }

  /** A última direção apertada vence (permite trocar de direção sem soltar a anterior). */
  ler(): EstadoControle {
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
    if (!s.direcao && !this.virtual.direcao && this.direcaoTocada) s.direcao = this.direcaoTocada;
    this.direcaoTocada = null;
    const indice = this.indiceDoGamepad();
    const pad = indice === null ? null : lerGamepad(indice, this.cfg);
    // Pausa do gamepad conta só na borda (apertou agora), para não pausar e despausar sem parar.
    const pausaPad = !!pad?.pausa && (!this.padAntes?.pausa||this.indicePadAntes!==indice);
    this.fonteRastreador.pad(indice,pad,!!(this.virtual.direcao||this.virtual.a||this.virtual.b||this.virtual.pausa));
    this.padAntes = pad;this.indicePadAntes=indice;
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

/**
 * Leitor de um gamepad que é de um jogador próprio (2º, 3º… controle na mesma tela). A pausa conta só na borda.
 */
export class LeitorGamepad {
  private antes: LeituraGamepad | null = null;
  constructor(readonly indice: number) {}
  ler(): EstadoControle {
    const p = lerGamepad(this.indice);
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

/**
 * O que aparece na tela para quem joga aqui. Com modo fixo, vale a escolha da pessoa; no automático, segue a última
 * entrada usada (toque → gamepad virtual desenhado, como antes).
 */
export function modoEfetivo(cfg: ConfigControles, fonte: FonteEntrada, toqueNaTela: boolean): Exclude<ModoControle, "auto"> {
  if (cfg.modo !== "auto") return cfg.modo;
  if (cfg.naTela === "sempre" || (cfg.naTela === "auto" && (toqueNaTela || fonte === "toque"))) return "virtual";
  return fonte === "gamepad" ? "gamepad" : "teclado";
}

/** Vibração curta quando o aparelho permite (e a preferência deixa); também no gamepad que tiver motor. */
export function vibrar(ms: number | number[]) {
  const cfg = carregarConfigCache();
  try {
    if (cfg.vibrar) navigator.vibrate?.(ms);
  } catch {
    // sem vibração
  }
  if (!cfg.vibrarGamepad) return;
  const duracao = Array.isArray(ms) ? ms.reduce((t, v, i) => (i % 2 === 0 ? t + v : t), 0) : ms;
  try {
    for (const p of Array.from(navigator.getGamepads?.() ?? [])) {
      const motor = (p as (Gamepad & { vibrationActuator?: { playEffect?: (tipo: string, opcoes: object) => Promise<unknown> } }) | null)?.vibrationActuator;
      if (p?.connected && motor?.playEffect) void motor.playEffect("dual-rumble", { duration: Math.min(400, duracao), strongMagnitude: duracao > 30 ? 0.7 : 0.35, weakMagnitude: 0.5 }).catch(() => {});
    }
  } catch {
    // navegador sem vibração de gamepad
  }
}

let cache: {chave:string;config:ConfigControles} | null = null;
aoMudarConfig(c => { cache = {chave:chaveConfigControles(),config:c}; });
export function carregarConfigCache(): ConfigControles {
  const chave=chaveConfigControles();
  if (!cache || cache.chave!==chave) cache = {chave,config:carregarConfig()};
  return cache.config;
}

/** O mínimo de uma vaga para saber de onde vem a entrada dela. */
export interface OrigemVaga { bot: unknown; controle?: number; gamepad?: number }
interface RemotasLeitura { ler(vaga: number): { x: Direcao | null; a: boolean; b: boolean; p: boolean; eixoX?: number; eixoY?: number; domino?: Entrada["domino"] } }

/**
 * Lê a entrada de todas as vagas num passo: quem joga na tela (teclado, toque e o 1º gamepad livre), quem tem um
 * gamepad próprio, os celulares da sala e os bots (vazio). Também diz se alguém apertou pausa.
 */
export class LeitorDaPartida {
  private pads = new Map<number, LeitorGamepad>();
  constructor(private vagas: OrigemVaga[], private controles: Controles, private local: number) {
    vagas.forEach((v, i) => { if (v.gamepad !== undefined && !v.bot) this.pads.set(i, new LeitorGamepad(v.gamepad)); });
    controles.gamepadsDeOutros = vagas.filter(v => v.gamepad !== undefined).map(v => v.gamepad!);
  }

  ler(remotas?: RemotasLeitura): { entradas: Entrada[]; pausa: boolean; inicios: number[] } {
    this.controles.gamepadsDeOutros = this.vagas.filter(v => v.gamepad !== undefined).map(v => v.gamepad!);
    const c = this.controles.ler();
    let pausa = c.pausa;
    const inicios: number[] = c.pausa && this.local >= 0 ? [this.local] : [];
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
        const p = pad.ler();
        pausa ||= p.pausa;
        if (p.pausa) inicios.push(i);
        return { direcao: p.direcao, a: p.a, b: p.b, eixoX: p.eixoX, eixoY: p.eixoY };
      }
      return i === this.local ? { direcao: c.direcao, a: c.a, b: c.b, eixoX: c.eixoX, eixoY: c.eixoY } : { direcao: null, a: false, b: false };
    });
    return { entradas, pausa, inicios };
  }
}
