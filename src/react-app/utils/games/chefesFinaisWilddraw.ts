export { type EstadoChefeFinalWilddraw, type EspecialChefeFinalWilddraw } from "./contratosChefesFinaisWilddraw.ts";
import { type EstadoChefeFinalWilddraw, type EspecialChefeFinalWilddraw } from "./contratosChefesFinaisWilddraw.ts";
import type {BiomaLimiar,Ponto} from "./tiposEstadoLimiarWilddraw.ts";
import type {Elemento} from "./cartasLimiar.ts";
import type {GolpeSubchefeWilddraw} from "./subchefesWilddraw.ts";
type Estrategia="exposto"|"flanco"|"perto"|"longe"|"escolta";
type PerfilChefe={estrategia:Estrategia;fases:readonly string[];golpes:readonly [GolpeSubchefeWilddraw,GolpeSubchefeWilddraw,GolpeSubchefeWilddraw]};
const g=(nome:string,forma:GolpeSubchefeWilddraw["forma"],r:number,largura:number,preparo:number,intervalo:number,dano:number,elemento?:Elemento,efeito?:GolpeSubchefeWilddraw["efeito"]):GolpeSubchefeWilddraw=>
 ({nome,forma,r,largura,preparo,recuperacao:30,intervalo,dano,elemento,efeito});
/** A estratégia define a abertura real de defesa. Só os guardiões com arco de fases interrompem uma vez por limiar. */
export const CHEFES_FINAIS_WILDDRAW={
 jardim:{estrategia:"exposto",fases:["Coroa de pedra","Coração âmbar","Última galhada"],golpes:[g("Galhos condenados","corte",5.2,1.02,43,126,26,undefined,"repelir"),g("Círculo do coração","anel",5.4,2.4,49,146,25,"faísca"),g("Raízes da coroa","cruz",5.4,.78,53,156,28,undefined)]},
 geada:{estrategia:"longe",fases:["Vitrais congelados","Estufa partida"],golpes:[g("Sopro de inverno","trilho",10.2,1.1,45,132,26,"gelo"),g("Fratura dos vitrais","ilhas",2.1,3.5,50,150,25,"gelo"),g("Granizo do draco","rajada",10.5,.31,44,131,15,"gelo")]},
 eclipse:{estrategia:"flanco",fases:["Trono sem Sol","Eclipse total","Coroa obscura"],golpes:[g("Quatro braços do rei","cruz",5.8,.78,46,138,25,"névoa"),g("Disco do eclipse","anel",5.8,2.8,50,147,27,"névoa"),g("Sentença da penumbra","zona",2.9,0,54,158,29,"névoa","atrair")]},
 "brejo-sinos":{estrategia:"exposto",fases:[""],golpes:[g("Sino rachado","anel",4.9,1.65,46,129,24,"névoa"),g("Raízes do campanário","trilho",8.9,.9,44,131,25,undefined,"atrair"),g("Eco do brejo","ilhas",2.3,3.2,48,145,24,"névoa")]},
 "costa-afundada":{estrategia:"perto",fases:["Galeão naufragado","Rainha das marés"],golpes:[g("Ondas de quilha","trilho",10.8,1.35,47,138,27,"gelo","repelir"),g("Tentáculos da nau","cruz",5.3,.93,49,147,26,undefined),g("Maré da rainha","zona",3.15,0,52,151,28,"gelo","atrair")]},
 "mina-ambar":{estrategia:"escolta",fases:[""],golpes:[g("Câmara fóssil","zona",2.85,0,49,146,25,"faísca"),g("Mandíbulas de resina","corte",4.8,.84,44,132,28,undefined),g("Colônia prismática","rajada",9.3,.39,46,137,14,"faísca")]},
 "desfiladeiro-sal":{estrategia:"longe",fases:["Anfiteatro de sal","Coroa erodida"],golpes:[g("Escarpas da senhora","cruz",6.0,.63,48,140,24,undefined),g("Fendas salinas","ilhas",2.0,3.9,53,152,26,undefined),g("Sal cortante","rajada",11.0,.26,43,128,15,undefined)]},
 "forja-submersa":{estrategia:"exposto",fases:["Cabeças de cobre","Pressão da caldeira","Fornalha aberta"],golpes:[g("Tríplice brasido","rajada",10.0,.37,43,129,15,"brasa"),g("Válvulas de vapor","ilhas",2.55,3.3,50,149,26,"brasa"),g("Caldeira em erupção","anel",6.0,2.5,55,159,29,"brasa","repelir")]},
 "picos-vidro":{estrategia:"flanco",fases:[""],golpes:[g("Cordilheira viva","trilho",10.4,.74,46,133,26,"gelo"),g("Cristais de espigão","cruz",5.6,.55,49,140,25,"gelo"),g("Espinhos em leque","rajada",10.2,.22,42,124,16,"gelo")]},
 "deserto-cinza":{estrategia:"perto",fases:["Portão faminto","Torre desmoronada"],golpes:[g("Boca da torre","corte",5.9,.72,46,137,29,undefined,"atrair"),g("Nuvem de fuligem","zona",3.0,0,51,149,25,"névoa"),g("Punhos das ruínas","ilhas",2.4,3.6,53,154,28,undefined)]},
 "falesias-cobre":{estrategia:"flanco",fases:["Cabine em carga","Contrapesos soltos"],golpes:[g("Contrapesos do titã","ilhas",2.1,4.1,45,134,27,undefined,"repelir"),g("Guia do elevador","trilho",11,.84,47,139,26,"faísca"),g("Cabo de cobre","cruz",5.2,.71,51,153,26,"faísca","atrair")]},
 "biblioteca-viva":{estrategia:"longe",fases:[""],golpes:[g("Rolo do arquivo","anel",5.0,2.35,47,135,24,undefined),g("Pergaminhos afiados","rajada",10.4,.29,43,128,15,"névoa"),g("Estantes da memória","trilho",9.4,1.07,48,142,25,undefined)]},
 "campo-esporos":{estrategia:"escolta",fases:["Colônia das seis copas","Catedral em flor"],golpes:[g("Esporos da colônia","ilhas",2.6,3.4,49,140,25,"névoa"),g("Raízes da catedral","cruz",5.3,.84,47,138,26,undefined),g("Nuvem da catedral","zona",3.2,0,54,157,28,"névoa")]},
 "bosque-invertido":{estrategia:"perto",fases:[""],golpes:[g("Raízes da laje","cruz",5.9,.77,45,135,25,undefined,"atrair"),g("Laje suspensa","zona",2.9,0,49,145,28,undefined,"repelir"),g("Chuva de folhas","rajada",9.2,.41,46,134,14,"névoa")]},
 "bastilha-trovao":{estrategia:"exposto",fases:["Coroa de ameias","Cristal em tormenta","Último trovão"],golpes:[g("Torres condutoras","cruz",6.1,.52,48,139,26,"faísca"),g("Arco do regente","trilho",11.4,.67,46,135,28,"faísca"),g("Anel da tempestade","anel",6.2,2.6,54,158,29,"faísca")]},
 "recife-madreperola":{estrategia:"flanco",fases:[""],golpes:[g("Leque da matriarca","corte",5.0,1.18,44,133,26,undefined),g("Pérola da maré","zona",2.8,0,50,146,27,"gelo","repelir"),g("Coral em espiral","anel",5.3,1.9,48,141,25,"gelo")]},
 "salao-espelhos":{estrategia:"exposto",fases:["Máscara coroada","Tríptico aberto"],golpes:[g("Espelhos laterais","ilhas",2.2,3.7,46,135,25,"névoa"),g("Feixes do trumeau","trilho",10.7,.62,44,129,26,"faísca"),g("Reflexo da majestade","cruz",5.7,.68,52,153,28,"névoa")]},
 "pomar-celeste":{estrategia:"escolta",fases:[""],golpes:[g("Cascata da galhada","trilho",9.5,1.3,46,135,25,"gelo","repelir"),g("Brotos da cascata","zona",2.7,0,48,141,26,undefined),g("Galhos do pomar","corte",5.5,.96,43,128,27,undefined)]},
 "vale-ossadas":{estrategia:"perto",fases:["Sedimento antigo","Costelas expostas"],golpes:[g("Presas do leito","corte",5.7,.75,42,127,29,undefined,"repelir"),g("Costelas partidas","cruz",5.5,.91,50,146,25,undefined),g("Estilhaços fósseis","rajada",10.2,.33,47,139,15,undefined)]},
 "cratera-rubra":{estrategia:"exposto",fases:["Basalto ancestral","Fissuras incandescentes","Coroa da caldeira"],golpes:[g("Coroa de basalto","anel",5.6,2.1,46,137,26,"brasa"),g("Fissuras do ancião","ilhas",2.45,3.8,51,150,28,"brasa"),g("Erupção rubra","cruz",6.0,1.05,55,162,30,"brasa","repelir")]},
} as const satisfies Record<BiomaLimiar,PerfilChefe>;


export const prepararChefeFinalWilddraw=():EstadoChefeFinalWilddraw=>({fase:0,ciclo:0,transicaoAte:0,escolta:[]});
export const perfilChefeFinalWilddraw=(bioma:BiomaLimiar):PerfilChefe=>CHEFES_FINAIS_WILDDRAW[bioma];
export const golpeChefeFinalWilddraw=(bioma:BiomaLimiar,indice:0|1|2)=>perfilChefeFinalWilddraw(bioma).golpes[indice];
export function proximoGolpeChefeFinalWilddraw(bioma:BiomaLimiar,e:EstadoChefeFinalWilddraw):0|1|2{
 return (perfilChefeFinalWilddraw(bioma).fases.length===1?e.ciclo%3:(e.fase+e.ciclo%2)%3) as 0|1|2;
}
export const limiarProximaFaseChefeWilddraw=(bioma:BiomaLimiar,e:EstadoChefeFinalWilddraw,max:number)=>{
 const fases=perfilChefeFinalWilddraw(bioma).fases.length;
 return e.fase+1>=fases?0:Math.max(1,Math.ceil(max*(fases===2?.48:e.fase===0?.66:.31)));
};
export function avancarFaseChefeFinalWilddraw(bioma:BiomaLimiar,e:EstadoChefeFinalWilddraw,vida:number,max:number,passo:number){
 const limiar=limiarProximaFaseChefeWilddraw(bioma,e,max);if(!limiar||vida>limiar)return undefined;
 e.fase=(e.fase+1) as 1|2;e.ciclo=0;e.transicaoAte=passo+42;
 return limiar;
}
export function fatorDefesaChefeFinalWilddraw(bioma:BiomaLimiar,e:EstadoChefeFinalWilddraw,m:Ponto,j:Ponto,ataque:{dx:number;dy:number;executado:boolean;fim:number}|undefined,passo:number,escoltaViva:boolean){
 if(e.transicaoAte>passo)return 0;
 const d=Math.hypot(j.x-m.x,j.y-m.y),rec=!!ataque&&ataque.executado&&ataque.fim>passo;
 switch(perfilChefeFinalWilddraw(bioma).estrategia){
  case "exposto":return rec?1.36:.80;
  case "flanco":return !ataque||rec?1:(j.x-m.x)*ataque.dx+(j.y-m.y)*ataque.dy>d*.40?.60:1.21;
  case "perto":return d<=3.5?1.22:.76;
  case "longe":return d>=4.5?1.19:.76;
  case "escolta":return escoltaViva?.60:1.15;
 }
}
export function dicaChefeFinalWilddraw(bioma:BiomaLimiar,e:EstadoChefeFinalWilddraw,passo:number,recuperando:boolean,escoltaViva:boolean){
 const p=perfilChefeFinalWilddraw(bioma);
 const dica=e.transicaoAte>passo?"Mudança de fase":({exposto:recuperando?"Coração exposto: ataque!":"Ataque na recuperação",flanco:"Contorne a guarda frontal",perto:"Aproxime-se para romper a defesa",longe:"Ataque de longe",escolta:escoltaViva?"Derrote a escolta":"Guarda aberta"})[p.estrategia];
 return (p.fases.length>1?`Fase ${e.fase+1}/${p.fases.length} · ${p.fases[e.fase]} · `:"")+dica;
}
const int=(v:unknown,min:number,max:number)=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const ponto=(v:unknown)=>!!v&&typeof v==="object"&&Number.isFinite((v as Ponto).x)&&Number.isFinite((v as Ponto).y)&&(v as Ponto).x>=0&&(v as Ponto).x<=28&&(v as Ponto).y>=0&&(v as Ponto).y<=18;
export function validarEspecialChefeFinalWilddraw(v:unknown):v is EspecialChefeFinalWilddraw|undefined{
 if(v===undefined)return true;if(!v||typeof v!=="object")return false;
 const e=v as EspecialChefeFinalWilddraw;return int(e.indice,0,2)&&ponto(e.origem)&&ponto(e.alvo)&&typeof e.reforco==="boolean";
}
export function validarEstadoChefeFinalWilddraw(v:unknown,bioma:BiomaLimiar):v is EstadoChefeFinalWilddraw|undefined{
 if(v===undefined)return true;if(!v||typeof v!=="object"||!CHEFES_FINAIS_WILDDRAW[bioma])return false;
 const e=v as EstadoChefeFinalWilddraw;return int(e.fase,0,perfilChefeFinalWilddraw(bioma).fases.length-1)&&int(e.ciclo,0,1000000)&&int(e.transicaoAte,0,0x7fffffff)&&Array.isArray(e.escolta)&&e.escolta.length<=3&&new Set(e.escolta).size===e.escolta.length&&e.escolta.every(x=>int(x,0,0x7fffffff));
}
