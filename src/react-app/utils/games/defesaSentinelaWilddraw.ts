import type { Ponto } from "./limiar.ts";

export type EventoDefesaSentinelaWilddraw="regular"|"ventos"|"arietes"|"reparo"|"reforcos";
export type MelhoriaDefesaSentinelaWilddraw="inicial"|"reparos"|"muralha"|"fortificacao";
export type DefesaSentinelaWilddraw=Ponto&{
 integridade:number;max:number;escudo:number;onda:number;evento:EventoDefesaSentinelaWilddraw;melhoria:MelhoriaDefesaSentinelaWilddraw;
 ultimoDano:number;sinalDano:number;
};
export const RAIO_SANTUARIO_SENTINELA=.70;
const EVENTOS:readonly EventoDefesaSentinelaWilddraw[]=["ventos","arietes","reparo","reforcos"];
const MELHORIAS:readonly MelhoriaDefesaSentinelaWilddraw[]=["reparos","muralha","fortificacao"];
export const EVENTOS_SENTINELA_WILDDRAW={
 regular:{nome:"Horda regular",movimento:1,danoEstrutura:1,extraMobs:0,escudo:0},
 ventos:{nome:"Vento protetor",movimento:.78,danoEstrutura:1,extraMobs:0,escudo:0},
 arietes:{nome:"Aríetes do cerco",movimento:1,danoEstrutura:1.3,extraMobs:0,escudo:0},
 reparo:{nome:"Vigília do santuário",movimento:1,danoEstrutura:1,extraMobs:0,escudo:18},
 reforcos:{nome:"Reforços da horda",movimento:1,danoEstrutura:1,extraMobs:2,escudo:0},
} as const;
export const MELHORIAS_SENTINELA_WILDDRAW={inicial:"Torre de guarda",reparos:"Reparo da estrutura",muralha:"Muralha de proteção",fortificacao:"Fortificação reforçada"} as const;
const dist=(a:Ponto,b:Ponto)=>Math.hypot(a.x-b.x,a.y-b.y);
function hash(seed:number,onda:number){let n=(seed>>>0)^Math.imul(onda,0x9e3779b9);n=Math.imul(n^(n>>>16),0x85ebca6b);return (n^(n>>>13))>>>0;}
export function eventoDefesaSentinelaWilddraw(semente:number,onda:number):EventoDefesaSentinelaWilddraw{
 if(onda<3||onda%3!==0)return "regular";
 return EVENTOS[hash(semente,onda)%EVENTOS.length];
}
export function criarDefesaSentinelaWilddraw(centro:Ponto,jogadores:number):DefesaSentinelaWilddraw{
 const max=130+25*Math.max(0,Math.min(7,jogadores-1));
 return {...centro,integridade:max,max,escudo:0,onda:1,evento:"regular",melhoria:"inicial",ultimoDano:-1000,sinalDano:-1000};
}
/** O prêmio de cada onda é estrutural e independe das cartas individuais já ofertadas pelo motor. */
export function avancarDefesaSentinelaWilddraw(d:DefesaSentinelaWilddraw,onda:number,seed:number){
 if(onda<=d.onda||d.integridade<=0)return;
 for(let n=d.onda+1;n<=onda;n++){
   d.onda=n;d.melhoria=MELHORIAS[(n-2)%MELHORIAS.length];
   d.evento=eventoDefesaSentinelaWilddraw(seed,n);
   if(d.melhoria==="reparos")d.integridade=Math.min(d.max,d.integridade+Math.max(12,Math.round(d.max*.09)));
   else if(d.melhoria==="muralha")d.escudo=Math.min(64,d.escudo+18);
   else {const ganho=Math.min(12,400-d.max);d.max+=ganho;d.integridade=Math.min(d.max,d.integridade+ganho);}
   d.escudo=Math.min(64,d.escudo+EVENTOS_SENTINELA_WILDDRAW[d.evento].escudo);
 }
}
export function fatoresDefesaSentinelaWilddraw(d?:DefesaSentinelaWilddraw){return EVENTOS_SENTINELA_WILDDRAW[d?.evento??"regular"];}
/** Golpe corporal precisa efetivamente encostar no raio da estrutura. Projéteis usam o próprio raio. */
export function atingeEstruturaSentinelaWilddraw(d:DefesaSentinelaWilddraw|undefined,p:Ponto,raio:number){
 return !!d&&d.integridade>0&&Number.isFinite(raio)&&raio>=0&&dist(d,p)<=RAIO_SANTUARIO_SENTINELA+raio;
}
/** A estrutura não recebe múltiplos impactos no mesmo instante, evitando morte sem aviso com 30 mobs. */
export function ferirEstruturaSentinelaWilddraw(d:DefesaSentinelaWilddraw,valor:number,passo:number){
 if(d.integridade<=0||!Number.isFinite(valor)||valor<=0||passo-d.ultimoDano<16)return 0;
 const dano=Math.max(1,Math.min(18,Math.round(valor*.55*fatoresDefesaSentinelaWilddraw(d).danoEstrutura)));
 const escudo=Math.min(d.escudo,dano);d.escudo-=escudo;const aplicado=Math.min(d.integridade,dano-escudo);
 d.integridade-=aplicado;d.ultimoDano=passo;d.sinalDano=passo;
 return escudo+aplicado;
}
export function resumoDefesaSentinelaWilddraw(d:DefesaSentinelaWilddraw){
 return {texto:(d.integridade>0?"Torre ":"Torre caída ")+Math.ceil(d.integridade)+"/"+d.max+(d.escudo?" · Escudo "+d.escudo:""),
   evento:d.integridade>0?EVENTOS_SENTINELA_WILDDRAW[d.evento].nome:"Defesa no chão",melhoria:d.integridade>0?MELHORIAS_SENTINELA_WILDDRAW[d.melhoria]:"Torre perdida"};
}
export function validarDefesaSentinelaQuadroWilddraw(v:unknown):v is DefesaSentinelaWilddraw|undefined{
 if(v===undefined)return true;
 if(!v||typeof v!=="object")return false;
 const d=v as DefesaSentinelaWilddraw;
 return [d.x,d.y,d.integridade,d.max,d.escudo,d.onda,d.ultimoDano,d.sinalDano].every(Number.isFinite)&&d.x>=0&&d.x<=28&&d.y>=0&&d.y<=18&&d.max>=130&&d.max<=400&&d.integridade>=0&&d.integridade<=d.max&&d.escudo>=0&&d.escudo<=64&&Number.isSafeInteger(d.onda)&&d.onda>0&&Object.prototype.hasOwnProperty.call(EVENTOS_SENTINELA_WILDDRAW,d.evento)&&Object.prototype.hasOwnProperty.call(MELHORIAS_SENTINELA_WILDDRAW,d.melhoria);
}
