import { HubDispositivos, RoteadorDispositivos } from "./hubDispositivos";
import { NordInput, type Leitura } from "@/react-app/utils/games/nordInput";
import { adaptadorCarregado, CHAVE_GAMEPAD_NORD } from "./clienteGamepad";
import {AlternadorFonteEntrada,type FonteEntrada} from "@/react-app/utils/games/fonteEntrada";
import { DIRECOES, type Direcao, type Entrada } from "@/react-app/utils/games/bombas";
import { aoMudarConfig, carregarConfig, chaveConfigControles, lerPad, lerPadCorrida, mapaDeTeclas, type AcaoControle, type ConfigControles, type LeituraGamepad } from "@/react-app/utils/games/configControles";

/**
 * Entrada unificada dos jogos: teclado (teclas remapeáveis nas preferências), o controle virtual de toque e o controle
 * de videogame (gamepad). Tudo se soma no mesmo estado.
 */
export interface EstadoControle { direcao: Direcao | null; a: boolean; b: boolean; pausa: boolean; eixoX?: number; eixoY?: number }

const hubSessao=new HubDispositivos();let roteadorAtivo:RoteadorDispositivos|null=null;
if(typeof window!=="undefined")window.addEventListener("gamepaddisconnected",e=>hubSessao.desconectar(e.gamepad.index,e.gamepad.id));
const vazio = (): EstadoControle => ({ direcao: null, a: false, b: false, pausa: false });

/** Gamepads conectados agora (índice e nome), na ordem do navegador. */
export function gamepadsConectados(): { indice: number; nome: string; token:string; pendente:boolean; ocupado:boolean; automatico:boolean; aguardandoRetorno:boolean }[] {
  try {
    const pads=Array.from(navigator.getGamepads?.()??[]).map(p=>p?.connected&&(p.buttons.length||p.axes.length)?p:null);hubSessao.atualizar(pads);
    return hubSessao.conectados().map(p=>({indice:p.index,nome:p.id.replace(/\s*\(.*\)\s*$/," ").slice(0,40).trim()||`Controle ${p.index+1}`,token:p.token,pendente:p.pendente,ocupado:!!roteadorAtivo?.tokenOcupado(p.token),automatico:!!roteadorAtivo?.tokenAutomatico(p.token),aguardandoRetorno:!!roteadorAtivo?.aguardandoRetorno()}));
  } catch {
    return [];
  }
}

function escolherIndiceGamepad(pads:Gamepad[],escolha:string){return (adaptadorCarregado()?.selecionarGamepad(pads,escolha).pad??pads.find(p=>p.mapping==="standard")??pads[0])?.index??null;}
/** Resolve o índice atual somente a partir do token, nunca de um índice salvo. */
export function indicesGamepadsDosTokens(tokens:readonly string[]){return gamepadsConectados().filter(p=>tokens.includes(p.token)).map(p=>p.indice);}
/** Identificação única do P1 para o lobby e a partida. */
export function gamepadDoP1(excluidos: readonly number[] = []): number | null {
    try {
      const livres=new Set(gamepadsConectados().filter(p=>!p.pendente&&!p.aguardandoRetorno&&(!p.ocupado||p.automatico)).map(p=>p.indice));
      const pads = Array.from(navigator.getGamepads?.() ?? []).filter((p): p is Gamepad =>
        !!p?.connected && !excluidos.includes(p.index) && livres.has(p.index) && (p.buttons.length > 0 || p.axes.length > 0));
      let escolha = "";
      try { escolha = localStorage.getItem(CHAVE_GAMEPAD_NORD) ?? ""; } catch { /* modo privado */ }
      return escolherIndiceGamepad(pads,escolha);
    } catch { return null; }
}

export type PerfilEntradaJogo = "padrao" | "corrida";

/** Lê um gamepad pelo índice (null se não estiver conectado). */
export function lerGamepad(indice: number, cfg: ConfigControles = carregarConfig(), tipo: PerfilEntradaJogo = "padrao"): LeituraGamepad | null {
  try {
    const p = navigator.getGamepads?.()[indice];
    if (!p?.connected) return null;
    const a = adaptadorCarregado();
    const ler = tipo === "corrida" ? lerPadCorrida : lerPad;
    if (!a) return ler(p, cfg);
    const perfil = a.perfilGamepad(p);
    const [x, y] = a.eixosDoPad(p, perfil);
    return ler({ mapping:p.mapping, buttons: p.buttons, axes: [x,y] }, { ...cfg, zonaMorta: Math.max(cfg.zonaMorta,perfil.zona) });
  } catch {
    return null;
  }
}

export class Controles {
  private perfilAtual: PerfilEntradaJogo;
  constructor(perfil: PerfilEntradaJogo = "padrao") { this.perfilAtual=perfil; }
  get perfilEntrada(){return this.perfilAtual;}
  /** Trocar o jogo não recria o roteador nem reaproveita uma leitura velha. */
  definirPerfilEntrada(perfil:PerfilEntradaJogo){if(this.perfilAtual!==perfil){this.perfilAtual=perfil;this.limparEntrada();}}

  private apertadas = new Map<string, number>();
  /** Botões tocados desde a última leitura: um toque rápido (apertar e soltar entre dois passos) não se perde. */
  private tocados = new Set<"a" | "b" | "pausa">();
  private tocadosVirtuais = new Set<"a" | "b" | "pausa">();
  private direcaoVirtualTocada: Direcao | null = null;
  private mistura = new NordInput();
  /** Direção tocada desde a última leitura (puzzles contam cada toque na seta, mesmo se soltar antes do passo). */
  private direcaoTocada: Direcao | null = null;
  private vetorTocado: { eixoX: number; eixoY: number } | null = null;
  private ordem = 0;
  private cfg: ConfigControles = carregarConfig();
  private teclas = mapaDeTeclas(this.cfg);
  private pararDeOuvir: (() => void) | null = null;
  /** Último estado do gamepad (para o toque rápido nos botões dele também contar). */
  private padAntes: LeituraGamepad | null = null;
  private tokenPadAntes:string|null=null;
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
  readonly roteadorDispositivos=new RoteadorDispositivos(hubSessao);
  private pedidosDispositivos:{vaga:number;indice:number;token?:string}[]=[];
  atualizarVagasDispositivos(pedidos:{vaga:number;indice:number;token?:string}[]){this.pedidosDispositivos=pedidos;roteadorAtivo=this.roteadorDispositivos;this.atualizarDispositivos();}
  private atualizarDispositivos(){try{const pads=Array.from(navigator.getGamepads?.()??[]).map(p=>p?.connected&&(p.buttons.length||p.axes.length)?p:null);this.roteadorDispositivos.atualizar(pads,this.pedidosDispositivos);this.gamepadsDeOutros=this.roteadorDispositivos.ocupados();}catch{this.roteadorDispositivos.atualizar([],this.pedidosDispositivos);this.gamepadsDeOutros=[];}}
  vibrarVaga(vaga:number,local:number,ms:number|number[],permitir=this.cfg.vibrar){if(!permitir)return;if(vaga===local)vibrar(ms,permitir);const indice=vaga===local?this.indiceDoGamepad():this.roteadorDispositivos.indice(vaga);if(indice===null)return;try{const pad=navigator.getGamepads?.()[indice],duracao=Math.min(400,Math.max(0,Array.isArray(ms)?ms.reduce((a,b)=>a+b,0):ms));if(pad?.connected&&duracao>0)void pad.vibrationActuator?.playEffect("dual-rumble",{duration:duracao,startDelay:0,strongMagnitude:.6,weakMagnitude:.35}).catch(()=>{});}catch{/* controle sem atuador */}}

  private aoApertar = (e: KeyboardEvent) => {
    const acao = this.teclas.get(e.code);
    if (!acao) return;
    if ((e.target as HTMLElement | null)?.closest("input, textarea, select, [data-sem-atalho]") || document.querySelector("dialog[data-tutorial-curto][open]")) return;
    if(e.repeat&&!this.apertadas.has(e.code))return;
    e.preventDefault();
    this.fonteRastreador.teclado();
    if ((acao === "a" || acao === "b" || acao === "pausa") && !e.repeat) this.tocados.add(acao);
    else if (!e.repeat && acao !== "a" && acao !== "b" && acao !== "pausa") this.direcaoTocada = acao;
    if (!this.apertadas.has(e.code)) this.apertadas.set(e.code, ++this.ordem);
  };
  private aoSoltar = (e: KeyboardEvent) => this.apertadas.delete(e.code);
  private aoSair = () => { this.apertadas.clear(); this.virtual = vazio(); this.tocados.clear(); this.tocadosVirtuais.clear(); this.direcaoVirtualTocada = null; this.direcaoTocada = null; this.vetorTocado = null; };

  /** Limpa toques e o misturador; o leitor continua observando o gamepad físico para exigir soltura. */
  limparEntrada(){this.aoSair();this.mistura=new NordInput();}

  get config(): ConfigControles { return this.cfg; }

  /** Toque de botão vindo do controle virtual (não se perde mesmo se soltar antes do próximo passo). */
  tocar(acao: "a" | "b" | "pausa") {
    this.tocadosVirtuais.add(acao);
  }

  /** Toque no direcional do controle virtual. */
  tocarDirecao(d: Direcao) {
    this.direcaoVirtualTocada = d;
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
    if(roteadorAtivo===this.roteadorDispositivos)roteadorAtivo=null;
  }

  private indiceDoGamepad(): number | null {
    this.atualizarDispositivos();
    if (this.gamepad === null) return null;
    if (typeof this.gamepad === "number") return this.gamepad;
    try {
      const pads = Array.from(navigator.getGamepads?.() ?? []).filter((p): p is Gamepad =>
        !!p?.connected && !this.gamepadsDeOutros.includes(p.index) && (p.buttons.length > 0 || p.axes.length > 0));
      let escolha = "";
      try { escolha = localStorage.getItem(CHAVE_GAMEPAD_NORD) ?? ""; } catch { /* modo privado */ }
      return this.roteadorDispositivos.escolherAutomatico(escolha,indices=>{const livres=pads.filter(p=>indices.includes(p.index));return escolherIndiceGamepad(livres,escolha);});
    } catch { return null; }
  }

  /** A última direção apertada vence (permite trocar de direção sem soltar a anterior). */
  lerFontes(agora: number): Leitura[] {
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
    if (!s.direcao && this.direcaoTocada) s.direcao = this.direcaoTocada;
    this.direcaoTocada = null;
    const indice = this.indiceDoGamepad();
    const pad = indice === null ? null : lerGamepad(indice, this.cfg, this.perfilEntrada);
    const tokenPad=indice===null?null:hubSessao.tokenDoIndice(indice);
    const pausaPad = !!pad?.pausa && (!this.padAntes?.pausa||this.tokenPadAntes!==tokenPad);
    this.fonteRastreador.pad(indice,pad,!!(this.virtual.direcao||this.virtual.a||this.virtual.b||this.virtual.pausa));
    this.padAntes = pad;this.tokenPadAntes=tokenPad;
    const tecla = s.direcao ? { eixoX: Math.sign(tecladoX) || DIRECOES[s.direcao][0], eixoY: Math.sign(tecladoY) || DIRECOES[s.direcao][1] } : { eixoX: 0, eixoY: 0 };
    const virtual = {...this.virtual};
    for(const t of this.tocadosVirtuais) virtual[t]=true;
    this.tocadosVirtuais.clear();
    virtual.direcao ??= this.direcaoVirtualTocada;
    const toque= this.virtual.direcao ? {eixoX:this.virtual.eixoX??DIRECOES[this.virtual.direcao][0],eixoY:this.virtual.eixoY??DIRECOES[this.virtual.direcao][1]} : this.vetorTocado??(virtual.direcao?{eixoX:DIRECOES[virtual.direcao][0],eixoY:DIRECOES[virtual.direcao][1]}:{eixoX:0,eixoY:0});
    this.direcaoVirtualTocada=null;this.vetorTocado=null;
    const eixos=pad?.direcao ? {eixoX:pad.eixoX??DIRECOES[pad.direcao][0],eixoY:pad.eixoY??DIRECOES[pad.direcao][1]} : {eixoX:0,eixoY:0};
    // As leituras pertencem ao mesmo quadro. Em empate preserva a prioridade toque, teclado, gamepad.
    return [{meio:"toque",em:agora,...virtual,...toque,normalizada:true},{meio:"teclado",em:agora,...s,...tecla,normalizada:true},{meio:"controle",em:agora,...vazio(),...pad,...eixos,pausa:pausaPad,normalizada:true}];
  }
  ler(): EstadoControle {
    const agora=performance.now();for(const l of this.lerFontes(agora))this.mistura.receber(0,l);
    const {direcao,a,b,pausa,eixoX=0,eixoY=0}=this.mistura.ler(0,agora);return {direcao,a,b,pausa,eixoX,eixoY};
  }
}

/**
 * Leitor de um gamepad que é de um jogador próprio (2º, 3º… controle na mesma tela). A pausa conta só na borda.
 */
export class LeitorGamepad {
  private antes: LeituraGamepad | null = null;
  constructor(readonly indice: number|null) {}
  ler(indice=this.indice, tipo:PerfilEntradaJogo="padrao"): EstadoControle {
    const p = indice===null?null:lerGamepad(indice,carregarConfigCache(),tipo);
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
export function vibrar(ms: number | number[], permitir=carregarConfigCache().vibrar) {
  try {
    if (!permitir) return;
    navigator.vibrate?.(ms);
  } catch {
    // sem vibração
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
export interface OrigemVaga { bot: unknown; controle?: number; gamepad?: number; gamepadToken?:string }
interface RemotasLeitura { vagaDesconectada?(vaga: number): boolean; ler(vaga: number): { x: Direcao | null; a: boolean; b: boolean; p: boolean; eixoX?: number; eixoY?: number; domino?: Entrada["domino"] } }

/**
 * Lê a entrada de todas as vagas num passo: quem joga na tela (teclado, toque e o 1º gamepad livre), quem tem um
 * gamepad próprio, os celulares da sala e os bots (vazio). Também diz se alguém apertou pausa.
 */
export class LeitorDaPartida {
  private pads = new Map<number, LeitorGamepad>();
  private nordInput = new NordInput();
  constructor(private vagas: OrigemVaga[], private controles: Controles, private local: number) {
    vagas.forEach((v, i) => { if (v.gamepad !== undefined && !v.bot) this.pads.set(i, new LeitorGamepad(v.gamepad)); });
    controles.atualizarVagasDispositivos(vagas.flatMap((v,i)=>v.gamepad!==undefined&&!v.bot?[{vaga:i,indice:v.gamepad,token:v.gamepadToken}]:[]));
  }

  ler(remotas?: RemotasLeitura): { entradas: Entrada[]; pausa: boolean; inicios: number[] } {
    this.controles.atualizarVagasDispositivos(this.vagas.flatMap((v,i)=>v.gamepad!==undefined&&!v.bot?[{vaga:i,indice:v.gamepad,token:v.gamepadToken}]:[]));
    if(this.local<0)this.controles.roteadorDispositivos.liberarAutomatico();
    const agora=performance.now(), fontes=this.local>=0?this.controles.lerFontes(agora):[];
    let pausa=false; const inicios:number[]=[];
    const entradas=this.vagas.map((v,i)=>{
      if(v.bot)return {direcao:null,a:false,b:false};
      let domino:Entrada["domino"];
      // Uma vaga que troca de origem nao herda o ultimo estado de outra origem.
      const ativos=v.controle!==undefined?["celular"]:v.gamepad!==undefined?["controle"]:i===this.local?["toque","teclado","controle"]:[];
      for(const meio of ["toque","teclado","controle","celular"] as const)if(!ativos.includes(meio))this.nordInput.esquecer(i,meio);
      if(v.controle!==undefined){
        const r=remotas?.ler(v.controle);domino=r?.domino;
        this.nordInput.receber(i,{meio:"celular",em:agora,direcao:r?.x??null,a:!!r?.a,b:!!r?.b,pausa:!!r?.p,eixoX:r?.eixoX,eixoY:r?.eixoY,normalizada:true});
      }else if(v.gamepad!==undefined){
        if(this.pads.get(i)?.indice!==v.gamepad)this.pads.set(i,new LeitorGamepad(v.gamepad));
        this.nordInput.receber(i,{...this.pads.get(i)!.ler(this.controles.roteadorDispositivos.indice(i),this.controles.perfilEntrada),meio:"controle",em:agora,normalizada:true});
      }else if(i===this.local){for(const l of fontes)this.nordInput.receber(i,l);}
      const {direcao,a,b,pausa:p,eixoX,eixoY}=this.nordInput.ler(i,agora);
      pausa ||= p;if(p)inicios.push(i);
      return {direcao,a,b,eixoX,eixoY,...(domino?{domino}:{}),...(v.controle!==undefined&&remotas?.vagaDesconectada?.(v.controle)?{desconectado:true as const}:{})};
    });
    return { entradas, pausa, inicios };
  }
}
