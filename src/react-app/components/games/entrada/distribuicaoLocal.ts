import { HubDispositivos } from "./hubDispositivos.ts";
export interface PadLocal { token:string; index:number; id:string; pendente:boolean }
export type ModoP1 = "automatico" | "teclado" | "controle" | "compartilhado";
export interface Distribuicao { principal:PadLocal|null; compartilhado:PadLocal|null; adicionais:PadLocal[]; pendentes:PadLocal[]; disponiveis:PadLocal[] }
export const hubLocal = new HubDispositivos();
let ouvindo=false;
/** Mantém a identidade somente na memória deste navegador. Nunca persiste ou envia o modelo/token. */
export function atualizarHubLocal():PadLocal[]{
  if(!ouvindo&&typeof window!=="undefined"){
    ouvindo=true;window.addEventListener("gamepaddisconnected",e=>{const p=(e as GamepadEvent).gamepad;if(p)hubLocal.desconectar(p.index,p.id);});
  }
  try {hubLocal.atualizar(Array.from(navigator.getGamepads?.()??[]).filter(p=>p?.connected&&(p.axes.length||p.buttons.length)));}
  catch {hubLocal.atualizar([]);}
  return hubLocal.conectados();
}
/** Um teclado/touch/controlador principal é uma vaga, não três. Remotos têm precedência na capacidade. */
export class DistribuidorLocal {
  private principal:string|null=null;
  private compartilhado:string|null=null;
  private modo:ModoP1="automatico";
  private excluidos=new Set<string>();
  private ordem:string[]=[];
  excluir(token:string,excluir:boolean){
    if(token===this.principal||token===this.compartilhado)return;
    if(excluir)this.excluidos.add(token);else this.excluidos.delete(token);
  }
  /** Escolha explícita só no lobby. Tokens pendentes nunca assumem uma vaga. */
  configurarP1(modo:ModoP1, token:string|null, segundo:string|null, pads:readonly PadLocal[]):boolean {
    const valido=(t:string|null)=>t!==null&&pads.some(p=>p.token===t&&!p.pendente);
    if(modo==="teclado"){this.modo=modo;this.principal=null;this.compartilhado=null;return true;}
    if(modo==="automatico"){this.modo=modo;this.principal=null;this.compartilhado=null;return true;}
    if(!valido(token)||segundo!==null&&(modo!=="compartilhado"||segundo===token||!valido(segundo)))return false;
    this.modo=modo;this.principal=token;this.compartilhado=segundo;
    this.excluidos.delete(token!);if(segundo)this.excluidos.delete(segundo);
    return true;
  }
  modoP1(){return this.modo;}
  tokenCompartilhado(){return this.compartilhado;}
  distribuir(pads:readonly PadLocal[], preferido:number|null, anfitriao=true, remotos=0, limite=8):Distribuicao{
    const validos=pads.filter(p=>!p.pendente);
    for(const p of validos)if(!this.ordem.includes(p.token))this.ordem.push(p.token);
    if(!this.principal&&anfitriao&&this.modo==="automatico"){
      this.principal=(validos.find(p=>p.index===preferido)??validos[0])?.token??null;
      if(this.principal)this.excluidos.delete(this.principal);
    }
    const principal=anfitriao?validos.find(p=>p.token===this.principal)??null:null;
    const compartilhado=anfitriao?validos.find(p=>p.token===this.compartilhado)??null:null;
    const max=Math.max(0,Math.min(8,limite)-Math.max(0,remotos)-(anfitriao?1:0));
    const extras=this.ordem.map(t=>validos.find(p=>p.token===t)).filter((p):p is PadLocal=>!!p&&p.token!==principal?.token&&p.token!==compartilhado?.token&&!this.excluidos.has(p.token));
    const adicionais=extras.slice(0,max);
    return {principal,compartilhado,adicionais,pendentes:pads.filter(p=>p.pendente),disponiveis:pads.filter(p=>p.token!==principal?.token&&p.token!==compartilhado?.token&&!adicionais.some(a=>a.token===p.token))};
  }
  tokenPrincipal(){return this.principal;}
}
export function indiceVinculado(token:string|undefined, fallback:number|undefined, hub=hubLocal):number|null{
  return token?hub.indiceDoToken(token):fallback??null;
}

/** Duas entradas autorizadas na mesma vaga: a primeira direção vence; ações não se perdem. */
export function combinarEntradaP1<T extends {direcao:unknown;eixoX?:number;eixoY?:number;a:boolean;b:boolean;pausa:boolean}>(a:T,b:T):T{
  const direcao=a.direcao||a.eixoX||a.eixoY?a:b;
  return {...direcao,a:a.a||b.a,b:a.b||b.b,pausa:a.pausa||b.pausa};
}
