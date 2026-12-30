import type { Ponto } from "./tiposEstadoLimiarWilddraw.ts";
type ItemImantado=Ponto&{tipo:"coração"|"elixir"|"moeda"|"diamante"|"equipamento";donoSaque?:number;imantadoPara?:number};
type Destino=Ponto&{id:number;hp:number};
const distancia=(a:Ponto,b:Ponto)=>Math.hypot(a.x-b.x,a.y-b.y);
/** Moeda pessoal nunca muda de dono; poções são consumidas somente por arqueiro vivo. */
export function alvoImantadoSentinelaWilddraw<T extends Destino>(item:ItemImantado,jogadores:readonly T[]):T|undefined{
 if(item.tipo==="equipamento"){const dono=jogadores.find(j=>j.id===item.donoSaque&&j.hp>0);if(dono)item.imantadoPara=dono.id;return dono;}
 const saque=item.tipo==="moeda"||item.tipo==="diamante";
 const dono=saque&&item.donoSaque!==undefined?jogadores.find(j=>j.id===item.donoSaque):undefined;
 if(dono){item.imantadoPara=dono.id;return dono;}
 const alvo=jogadores.find(j=>j.id===item.imantadoPara&&j.hp>0);
 if(alvo)return alvo;
 const perto=jogadores.filter(j=>j.hp>0).sort((a,b)=>distancia(item,a)-distancia(item,b)||a.id-b.id)[0];
 if(perto)item.imantadoPara=perto.id;
 return perto;
}
/** Movimento contínuo: mais veloz à distância, desacelera na aproximação e não teleporta o drop. */
export function avancarItemSentinelaWilddraw(item:Ponto,alvo:Destino){
 const d=distancia(item,alvo);
 if(d<.67)return true;
 const passo=Math.min(d,.11+Math.min(.22,d*.025));
 item.x+=(alvo.x-item.x)/d*passo;item.y+=(alvo.y-item.y)/d*passo;
 return distancia(item,alvo)<.67;
}
