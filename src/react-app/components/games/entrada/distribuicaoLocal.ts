import { HubDispositivos } from "./hubDispositivos.ts";
export interface PadLocal { token:string; index:number; id:string; pendente:boolean }
export interface Distribuicao { principal:PadLocal|null; adicionais:PadLocal[]; pendentes:PadLocal[]; disponiveis:PadLocal[] }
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
  private excluidos=new Set<string>();
  private ordem:string[]=[];
  excluir(token:string,excluir:boolean){
    if(token===this.principal)return;
    if(excluir)this.excluidos.add(token);else this.excluidos.delete(token);
  }
  distribuir(pads:readonly PadLocal[], preferido:number|null, anfitriao=true, remotos=0, limite=8):Distribuicao{
    const validos=pads.filter(p=>!p.pendente);
    for(const p of validos)if(!this.ordem.includes(p.token))this.ordem.push(p.token);
    if(!this.principal&&anfitriao){
      this.principal=(validos.find(p=>p.index===preferido)??validos[0])?.token??null;
      if(this.principal)this.excluidos.delete(this.principal);
    }
    const principal=anfitriao?validos.find(p=>p.token===this.principal)??null:null;
    const max=Math.max(0,Math.min(8,limite)-Math.max(0,remotos)-(anfitriao?1:0));
    const extras=this.ordem.map(t=>validos.find(p=>p.token===t)).filter((p):p is PadLocal=>!!p&&p.token!==principal?.token&&!this.excluidos.has(p.token));
    const adicionais=extras.slice(0,max);
    return {principal,adicionais,pendentes:pads.filter(p=>p.pendente),disponiveis:pads.filter(p=>p.token!==principal?.token&&!adicionais.some(a=>a.token===p.token))};
  }
  tokenPrincipal(){return this.principal;}
}
export function indiceVinculado(token:string|undefined, fallback:number|undefined, hub=hubLocal):number|null{
  return token?hub.indiceDoToken(token):fallback??null;
}
