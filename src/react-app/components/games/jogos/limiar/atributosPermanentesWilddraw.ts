import {snapshotCargaOficialV3Wilddraw} from "./cargaEconomiaV3Wilddraw.ts";
import {defesaTipadaEquipamentosWilddraw,fatorDefesaTipadaWilddraw,type GolpeTipadoWilddraw} from "./defesaTipadaWilddraw.ts";
import {armaDaPecaWilddraw} from "./catalogoArmasFantasiaWilddraw.ts";
import {parceiroCompativelWilddraw,familiarDaPecaWilddraw} from "./catalogoFamiliaresPermanentesWilddraw.ts";
import {encaixesLiberadosWilddraw,encantoWilddraw,gemaWilddraw,type VisualAprimoramentosWilddraw} from "./catalogoAprimoramentosWilddraw.ts";
import {atributosEquipadosComReforcosWilddraw} from "./reforcosWilddraw.ts";
import type {Atributos} from "../../../../utils/games/cartasLimiar.ts";
import type {JogadorLimiar} from "../../../../utils/games/limiar.ts";
import {ATRIBUTOS_EQUIPAMENTO,SLOTS_EQUIPAMENTO,encaixaEquipamento,fichaEquipamento,atributosEquipadosWilddraw,interpretarInventarioWilddraw,aparenciaEquipamentosWilddraw, type InventarioWilddrawState,type EquipamentoVisualWilddraw,type AtributosEquipamento} from "./dadosInventarioWilddraw.ts";
export type BonusEquipamentoWilddraw={vida:number;arma:number;passo:number;critico:number;esquiva:number;reducao:number;resistencia:number;familiar:number};
export type ContextoEquipamentoWilddraw={modo:string;ranqueado:boolean;evento:boolean;combateV3:boolean;defesaTipadaV1?:boolean;equilibrioLivreV1?:boolean};
export type SnapshotEquipamentoWilddraw={v:1;vaga:number;bonus:BonusEquipamentoWilddraw;bonusPrincipal?:BonusEquipamentoWilddraw;bonusReserva?:BonusEquipamentoWilddraw;aparencia:EquipamentoVisualWilddraw;aprimoramentos?:VisualAprimoramentosWilddraw};
export type JogadorComEquipamentoWilddraw=JogadorLimiar&{equipamentoPermanenteV1?:SnapshotEquipamentoWilddraw};
const CAPS={vida:40,arma:.35,passo:.18,critico:.12,esquiva:.12,reducao:.25,resistencia:.18,familiar:.30} as const;
/** In fresh casual campaigns the catalog and earned progression bound the real totals. Only simulation/probability ceilings remain. */
const LIMITES_TECNICOS={vida:Infinity,arma:Infinity,passo:1,critico:.95,esquiva:.40,reducao:.95,resistencia:.95,familiar:Infinity} as const;
const limites=(livre=false)=>livre?LIMITES_TECNICOS:CAPS;
const zero:BonusEquipamentoWilddraw={vida:0,arma:0,passo:0,critico:0,esquiva:0,reducao:0,resistencia:0,familiar:0};
const limitar=(n:unknown,max:number)=>typeof n==="number"&&Number.isFinite(n)?Math.max(0,Math.min(max,n)):0;
export function bonusDosAtributosWilddraw(a:AtributosEquipamento,livre=false):BonusEquipamentoWilddraw{const cap=limites(livre);
  return {
    vida:limitar(a.vida,cap.vida),arma:limitar((a.dano??0)/100,cap.arma),
    passo:limitar((a.velocidade??0)/100,cap.passo),critico:limitar((a.critico??0)/100,cap.critico),
    esquiva:limitar((a.esquiva??0)/100,cap.esquiva),reducao:limitar((a.defesa??0)/100,cap.reducao),
    resistencia:limitar((a.resistencia??0)/100,cap.resistencia),familiar:limitar((a.familiar??0)/100,cap.familiar),
  };
}
const permitido=(c:ContextoEquipamentoWilddraw)=>c.modo==="expedicao"&&c.combateV3&&!c.evento&&!c.ranqueado;
const livre=(c:ContextoEquipamentoWilddraw)=>permitido(c)&&c.equilibrioLivreV1===true;
export function snapshotEquipamentoWilddraw(vaga:number,estado:InventarioWilddrawState|null|undefined,contexto:ContextoEquipamentoWilddraw):SnapshotEquipamentoWilddraw|undefined{
  if(!permitido(contexto)||!Number.isInteger(vaga)||vaga<0||vaga>7)return undefined;
  const e=interpretarInventarioWilddraw(estado);if(!e)return undefined;
  const aparencia=aparenciaEquipamentosWilddraw(e);
  const bonus=bonusDosAtributosWilddraw(atributosEquipadosWilddraw(e),livre(contexto)),reserva=estadoComArmaReserva(e);
  return {v:1,vaga,bonus,aparencia,...(reserva?{bonusPrincipal:bonus,bonusReserva:bonusDosAtributosWilddraw(atributosEquipadosWilddraw(reserva),livre(contexto))}:{})};
}
/** Para coop local, a aparência declarada valida IDs e slots do catálogo, não posse remota.
 * Só deve ser usada na campanha sem ranking; nunca aceitar bônus numéricos enviados por cliente. */
export function snapshotDaAparenciaWilddraw(vaga:number,valor:unknown,contexto:ContextoEquipamentoWilddraw):SnapshotEquipamentoWilddraw|undefined{
  if(!permitido(contexto)||!Number.isInteger(vaga)||vaga<0||vaga>7||!valor||typeof valor!=="object"||Array.isArray(valor))return undefined;
  const aparencia:EquipamentoVisualWilddraw={},a:AtributosEquipamento={},r:AtributosEquipamento={};
  const origem=valor as Record<string,unknown>;
  for(const [slot] of SLOTS_EQUIPAMENTO){
    const id=origem[slot];if(typeof id!=="string")continue;
    const f=fichaEquipamento(id);if(!f||!encaixaEquipamento(f.tipo,slot)||slot==="familiarEquip"&&!parceiroCompativelWilddraw(aparencia.familiar,id))continue;
    aparencia[slot]=id;for(const [k] of ATRIBUTOS_EQUIPAMENTO)if(k!=="familiar"||!familiarDaPecaWilddraw(id)){
      if(slot!=="armaReserva")a[k]=(a[k]??0)+(f.atributos[k]??0);
      if(slot!=="arco")r[k]=(r[k]??0)+(f.atributos[k]??0);
    }
  }
  const bonus=bonusDosAtributosWilddraw(a,livre(contexto));return {v:1,vaga,aparencia,bonus,...(aparencia.arco&&aparencia.armaReserva?{bonusPrincipal:bonus,bonusReserva:bonusDosAtributosWilddraw(r,livre(contexto))}:{})};
}
/** A vaga vem do motor, nunca do payload de equipamento. Chamada exclusivamente na criação da partida, não na restauração. */
export function aplicarSnapshotEquipamentoWilddraw(j:JogadorComEquipamentoWilddraw,snapshot:SnapshotEquipamentoWilddraw|undefined,contexto:ContextoEquipamentoWilddraw):boolean{
  if(!permitido(contexto)||j.bot||j.equipamentoPermanenteV1||!snapshot||snapshot.v!==1||snapshot.vaga!==j.id)return false;
  const limpo=snapshotDaAparenciaWilddraw(j.id,snapshot.aparencia,contexto);if(!limpo)return false;
  return gravarBonusEquipamentoWilddraw(j,limpo);
}
function visualLocalAprimoramentosWilddraw(estado:InventarioWilddrawState,niveis:ReadonlyMap<string,number>,visual?:VisualAprimoramentosWilddraw):VisualAprimoramentosWilddraw|undefined{
  if(!visual)return undefined;const limpo:VisualAprimoramentosWilddraw={};
  for(const [slot] of SLOTS_EQUIPAMENTO){
    const item=estado.itens.find(i=>i.id===estado.equipados[slot]),ficha=item&&fichaEquipamento(item.ficha),v=visual[slot];
    if(!item||!ficha||!v||v.nivel!==(niveis.get(item.id)??0)||!Number.isInteger(v.nivel)||v.nivel<1||v.nivel>5)continue;
    const encanto=encantoWilddraw(v.encanto),max=encaixesLiberadosWilddraw(ficha,v.nivel);
    limpo[slot]={nivel:v.nivel,...(encanto?.tipos.includes(ficha.tipo)?{encanto:encanto.id}:{}),gemas:Array.from({length:max},(_,i)=>gemaWilddraw(v.gemas?.[i])?.id??null)};
  }
  return limpo;
}
function estadoComArmaReserva(estado:InventarioWilddrawState):InventarioWilddrawState|undefined{
 if(!estado.equipados.arco||!estado.equipados.armaReserva)return;
 const equipados={...estado.equipados,arco:estado.equipados.armaReserva};delete equipados.armaReserva;
 return {...estado,equipados};
}
/** A conta local é a única fonte dos níveis de reforço; nunca recebe níveis do avatar remoto. */
export function aplicarEquipamentoLocalWilddraw(j:JogadorComEquipamentoWilddraw,estado:InventarioWilddrawState,niveis:ReadonlyMap<string,number>,contexto:ContextoEquipamentoWilddraw,evolucao?:BonusEquipamentoWilddraw,aprimoramentos?:ReadonlyMap<string,AtributosEquipamento>,visual?:VisualAprimoramentosWilddraw):boolean{
  if(!permitido(contexto)||j.bot||j.equipamentoPermanenteV1)return false;const base=snapshotEquipamentoWilddraw(j.id,estado,contexto);if(!base)return false;const bonus=combinarBonusPermanenteWilddraw(bonusDosAtributosWilddraw(atributosEquipadosComReforcosWilddraw(estado,niveis,aprimoramentos),livre(contexto)),evolucao,livre(contexto)),reserva=estadoComArmaReserva(estado);return gravarBonusEquipamentoWilddraw(j,{...base,bonus,...(reserva?{bonusPrincipal:bonus,bonusReserva:combinarBonusPermanenteWilddraw(bonusDosAtributosWilddraw(atributosEquipadosComReforcosWilddraw(reserva,niveis,aprimoramentos),livre(contexto)),evolucao,livre(contexto))}:{}),...(visual?{aprimoramentos:visualLocalAprimoramentosWilddraw(estado,niveis,visual)}:{})});
}
/** A soma de árvore e peças respeita os limites permanentes, somente da conta local. */
export function combinarBonusPermanenteWilddraw(b:BonusEquipamentoWilddraw,e?:BonusEquipamentoWilddraw,livre=false):BonusEquipamentoWilddraw {
 const out={...zero},cap=limites(livre);for(const k of Object.keys(cap) as (keyof BonusEquipamentoWilddraw)[])out[k]=limitar(b[k]+limitar(e?.[k],cap[k]),cap[k]);return out;
}
/** Somente criacao de replay V3 com carga imutavel emitida pelo servidor.
 * O calculo deriva atributos do catalogo; nunca aceita bonus numerico remoto. */
export function aplicarCargaOficialV3Wilddraw(j:JogadorComEquipamentoWilddraw,carga:unknown,contexto:ContextoEquipamentoWilddraw):boolean{
 if(!permitido(contexto)||!livre(contexto)||j.bot||j.id!==0||j.equipamentoPermanenteV1)return false;
 const snap=snapshotCargaOficialV3Wilddraw(carga);return !!snap&&gravarBonusEquipamentoWilddraw(j,snap);
}
function gravarBonusEquipamentoWilddraw(j:JogadorComEquipamentoWilddraw,limpo:SnapshotEquipamentoWilddraw):boolean{
  const b=limpo.bonus;
  j.equipamentoPermanenteV1=limpo;const arma=armaDaPecaWilddraw(limpo.aparencia.arco);if(arma!=="arco")j.armaV1=arma;if(limpo.aparencia.arco&&limpo.aparencia.armaReserva&&limpo.bonusReserva){j.armaPrincipalV1=arma;j.armaReservaV1=armaDaPecaWilddraw(limpo.aparencia.armaReserva);}
  j.teto+=b.vida;j.hp+=b.vida;
  const aplicar=(k:keyof Atributos,n:number)=>{if(n)j.a[k]=(j.a[k]??0)+n;};
  aplicar("arma",b.arma);aplicar("passo",b.passo);aplicar("crítico",b.critico);aplicar("esquiva",b.esquiva);aplicar("familiarForte",b.familiar);
  return true;
}
/** Aplicar imediatamente antes de subtrair HP, depois de escudo/esquiva. Resistência reduz dano ambiental/elemental, defesa qualquer dano. */
export function danoAposEquipamentoWilddraw(j:JogadorComEquipamentoWilddraw,dano:number,elementalOuAmbiente:boolean,contexto:ContextoEquipamentoWilddraw,golpe?:GolpeTipadoWilddraw):number{
  if(!permitido(contexto)||!j.equipamentoPermanenteV1||!(dano>0)||!Number.isFinite(dano))return dano;
  const b=j.equipamentoPermanenteV1.bonus??zero,cap=limites(livre(contexto));
  const ativo=contexto.defesaTipadaV1===true&&!j.bot&&!!golpe;
  const resistir=elementalOuAmbiente||ativo&&!!golpe?.elemento;
  const adicional=ativo&&golpe?fatorDefesaTipadaWilddraw(defesaTipadaEquipamentosWilddraw(j.equipamentoPermanenteV1.aparencia,livre(contexto)),golpe):1;
  return dano*(1-limitar(b.reducao,cap.reducao))*(resistir?1-limitar(b.resistencia,cap.resistencia):1)*adicional;
}

/** Substitui apenas a contribuição de equipamento ativa, preservando cartas e
 * árvore. Aumentar o teto pela troca nunca cura; evita alternar para farmar HP. */
export function concluirTrocaEquipamentoWilddraw(j:JogadorComEquipamentoWilddraw,paraReserva:boolean):boolean{
 const eq=j.equipamentoPermanenteV1,atual=eq?.bonus,novo=paraReserva?eq?.bonusReserva:eq?.bonusPrincipal,arma=paraReserva?j.armaReservaV1:j.armaPrincipalV1;
 if(!eq||!atual||!novo||!arma||paraReserva===!!j.armaAlternadaV1)return false;
 j.teto=Math.max(1,j.teto+novo.vida-atual.vida);j.hp=Math.min(j.hp,j.teto);
 const delta=(k:keyof Atributos,a:number,b:number)=>{if(a!==b)j.a[k]=Math.max(0,(j.a[k]??0)+b-a);};
 delta("arma",atual.arma,novo.arma);delta("passo",atual.passo,novo.passo);delta("crítico",atual.critico,novo.critico);delta("esquiva",atual.esquiva,novo.esquiva);delta("familiarForte",atual.familiar,novo.familiar);
 eq.bonus=novo;if(paraReserva)j.armaAlternadaV1=true;else delete j.armaAlternadaV1;
 if(arma==="arco")delete j.armaV1;else j.armaV1=arma;
 return true;
}
