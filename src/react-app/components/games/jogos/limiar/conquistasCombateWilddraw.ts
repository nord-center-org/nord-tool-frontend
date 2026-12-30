import type {EstadoLimiar,JogadorLimiar} from "../../../../utils/games/limiar.ts";
import {BIOMAS_WILDDRAW,ehBiomaWilddraw} from "./catalogoBiomasWilddraw.ts";
import {ARMAS_FANTASIA_WILDDRAW,armaFantasiaValida,type ArmaFantasiaWilddraw} from "./catalogoArmasFantasiaWilddraw.ts";
import type {TipoAcontecimentoWilddraw} from "../../../../utils/games/acontecimentoWilddraw.ts";

type S=Pick<Storage,"getItem"|"setItem">;
type Tipo="guardioes"|"armas"|"desafios";
const catalogo:Record<Tipo,readonly string[]>={
 guardioes:BIOMAS_WILDDRAW.flatMap(b=>[b.id+":subchefe",b.id+":chefe"]),
 armas:Object.keys(ARMAS_FANTASIA_WILDDRAW),
 desafios:BIOMAS_WILDDRAW.flatMap(b=>["cacada","mercador","fenomeno","onda:cacada","onda:fenomeno"].map(t=>b.id+":"+t)),
};
const valido=(c:unknown):c is number=>typeof c==="number"&&Number.isSafeInteger(c)&&c>0;
const storagePadrao=():S|undefined=>{try{return globalThis.localStorage;}catch{return undefined;}};
const chave=(c:number,t:Tipo,v:string)=>"nord:wilddraw:conquista-combate:v1:"+c+":"+t+":"+v;
export const chaveTituloConquistaWilddraw=(c:number,t:string)=>"nord:wilddraw:missoes:v1:"+c+":titulo:"+t;
export function lerConquistasCombateWilddraw(conta?:number,s=storagePadrao()){
 const ler=(t:Tipo)=>{if(!valido(conta)||!s)return [];try{return catalogo[t].filter(v=>s.getItem(chave(conta,t,v))==="1");}catch{return [];}};
 return {guardioes:ler("guardioes"),armas:ler("armas"),desafios:ler("desafios")};
}
type Sessao={conta:number;s:S;conhecidas:Set<string>};
const sessoes=new WeakMap<EstadoLimiar,Sessao>();
/** So o motor local real arma o registrador; nunca o catalogo, replay competitivo ou espelho.
 * Chaves independentes, idempotentes e de tamanho limitado; nao alteram estado/RNG do motor. */
export function configurarConquistasCombateWilddraw(e:EstadoLimiar,c:{conta?:number;local:number;previa:boolean;ranqueado:boolean;privada:boolean;evento:boolean;desafioEspecial:boolean},s=storagePadrao()){
 if(!valido(c.conta)||!s||c.local!==0||c.previa||c.ranqueado||c.privada||c.evento||c.desafioEspecial||!e.combateV3||e.modo!=="expedicao"||e.tituloEvento||e.jogadores.length!==1||e.jogadores[0].bot||e.fase==="fim")return false;
 sessoes.set(e,{conta:c.conta,s,conhecidas:new Set()});return true;
}
function marcar(e:EstadoLimiar,j:JogadorLimiar,t:Tipo,v:string){
 const a=sessoes.get(e);if(!a||j!==e.jogadores[0]||j.bot||e.jogadores.length!==1||!catalogo[t].includes(v))return;
 const k=chave(a.conta,t,v);if(a.conhecidas.has(k))return;
 try{if(a.s.getItem(k)!=="1")a.s.setItem(k,"1");if(a.s.getItem(k)==="1")a.conhecidas.add(k);}catch{/* armazenamento indisponivel: nao inventa conquista */}
}
export function registrarGuardiaoConquistaWilddraw(e:EstadoLimiar,j:JogadorLimiar,classe:unknown){if(ehBiomaWilddraw(e.bioma)&&(classe==="subchefe"||classe==="chefe"))marcar(e,j,"guardioes",e.bioma+":"+classe);}
export function registrarArmaConquistaWilddraw(e:EstadoLimiar,j:JogadorLimiar,arma:ArmaFantasiaWilddraw,dano:number){if(armaFantasiaValida(arma)&&Number.isFinite(dano)&&dano>0)marcar(e,j,"armas",arma);}
export function registrarDesafioConquistaWilddraw(e:EstadoLimiar,j:JogadorLimiar,tipo:TipoAcontecimentoWilddraw,onda:boolean){if(ehBiomaWilddraw(e.bioma))marcar(e,j,"desafios",e.bioma+":"+(onda?"onda:":"")+tipo);}
