import type { Ponto } from "./limiar.ts";
export type IdRotaObjetivoWilddraw="ecos"|"limpar"|"resistir"|"guardiao";
type MissaoComum=Exclude<IdRotaObjetivoWilddraw,"guardiao">;
const COMUNS:readonly MissaoComum[]=["ecos","limpar","resistir"];
const TODOS:readonly IdRotaObjetivoWilddraw[]=[...COMUNS,"guardiao"];
export type EscolhaRotaWilddraw={opcoes:MissaoComum[];indice:number;autor:number};
export type RotaObjetivosWilddraw={raiz:number;atual:IdRotaObjetivoWilddraw;usados:IdRotaObjetivoWilddraw[];escolha?:EscolhaRotaWilddraw;segredos:number};
export type TipoSegredoRotaWilddraw="caçada"|"coleta"|"incursao"|"impecavel";
type BaseJogador={id:number;abates:number;moedas:number};
type Jogador=Ponto&{id:number;hp:number;bot:unknown;abates:number;moedas?:number};
export type SegredoRotaWilddraw={tipo:TipoSegredoRotaWilddraw;titulo:string;meta:number;premio:number;bases:BaseJogador[];ponto?:Ponto;revelado:boolean;ganhadores:number[]};
const TITULOS_SEGREDOS:Record<TipoSegredoRotaWilddraw,string>={"caçada":"Caçada oculta",coleta:"Tesouro escondido",incursao:"Marco secreto",impecavel:"Missão impecável"};
const TIPOS_SEGREDOS:readonly TipoSegredoRotaWilddraw[]=["caçada","coleta","incursao","impecavel"];
function hash(seed:number,texto:string){let h=(seed>>>0)^0x9e3779b9;for(let i=0;i<texto.length;i++){h=Math.imul(h^texto.charCodeAt(i),0x45d9f3b);h^=h>>>16;}return h>>>0;}
const perto=(a:Ponto,b:Ponto)=>Math.hypot(a.x-b.x,a.y-b.y);
export function criarRotaObjetivosWilddraw(raiz:number):RotaObjetivosWilddraw{
 const atual=COMUNS[hash(raiz,"primeira-missao")%COMUNS.length];
 return {raiz:raiz>>>0,atual,usados:[atual],segredos:0};
}
export function autorRotaObjetivosWilddraw(jogadores:readonly Pick<Jogador,"id"|"hp"|"bot">[]){
 return jogadores.find(j=>j.hp>0&&!j.bot)??jogadores.find(j=>j.hp>0);
}
/** Após cada missão, o conjunto de objetivos restantes permanece completo e sem repetição. */
export function prepararProximaRotaObjetivosWilddraw(r:RotaObjetivosWilddraw,raiz:number,autor:number):"escolha"|"avancar"|"fim"{
 if(r.escolha)return "escolha";
 const opcoes=COMUNS.filter(id=>!r.usados.includes(id));
 if(opcoes.length===2){
   const ordem=hash(raiz,"rota:"+r.usados.join(":"))%2?opcoes.reverse():opcoes;
   r.escolha={opcoes:ordem,indice:0,autor};return "escolha";
 }
 if(opcoes.length===1){r.atual=opcoes[0];r.usados.push(r.atual);return "avancar";}
 if(!r.usados.includes("guardiao")){r.atual="guardiao";r.usados.push(r.atual);return "avancar";}
 return "fim";
}
export function confirmarRotaObjetivosWilddraw(r:RotaObjetivosWilddraw,id:IdRotaObjetivoWilddraw,autor:number){
 const e=r.escolha;
 if(!e||e.autor!==autor||id==="guardiao"||!e.opcoes.includes(id)||r.usados.includes(id))return false;
 r.atual=id;r.usados.push(id);r.escolha=undefined;return true;
}
export function criarSegredoRotaWilddraw(raiz:number,etapa:number,bioma:string,jogadores:readonly Jogador[],pontos:readonly Ponto[],livre:(p:Ponto)=>boolean):SegredoRotaWilddraw{
 let tipo=TIPOS_SEGREDOS[hash(raiz,bioma+":segredo:"+etapa)%TIPOS_SEGREDOS.length],ponto:Ponto|undefined;
 if(tipo==="incursao"){
   const lugares=pontos.filter(q=>livre(q)&&jogadores.every(j=>perto(q,j)>3.6));
   if(lugares.length){const p=lugares[hash(raiz,"marco:"+bioma+":"+etapa)%lugares.length];ponto={x:p.x,y:p.y};}
   else tipo="caçada";
 }
 return {tipo,titulo:TITULOS_SEGREDOS[tipo],meta:tipo==="caçada"?3:tipo==="coleta"?6:1,premio:6+etapa*3,bases:jogadores.map(j=>({id:j.id,abates:j.abates,moedas:j.moedas??0})),ponto,revelado:false,ganhadores:[]};
}
/** Opcional, não participa da condição principal da missão; prêmio único e individual. */
export function revelarSegredoRotaWilddraw(s:SegredoRotaWilddraw,jogadores:readonly Jogador[],completou:boolean,semGolpes:boolean):readonly number[]{
 if(s.revelado)return [];
 const vivos=jogadores.filter(j=>j.hp>0&&!j.bot),ganhadores=vivos.filter(j=>{
   const b=s.bases.find(b=>b.id===j.id);
   if(s.tipo==="caçada")return !!b&&j.abates-b.abates>=s.meta;
   if(s.tipo==="coleta")return !!b&&(j.moedas??0)-b.moedas>=s.meta;
   if(s.tipo==="incursao")return !!s.ponto&&perto(j,s.ponto)<=1.30;
   return completou&&semGolpes;
 }).map(j=>j.id);
 if(!ganhadores.length)return [];
 s.revelado=true;s.ganhadores=ganhadores;
 return ganhadores;
}
export function segredoPublicoRotaWilddraw(s:SegredoRotaWilddraw|undefined){
 return s?.revelado?{...s,bases:[],ponto:undefined}:undefined;
}
export function validarRotaObjetivosQuadroWilddraw(v:unknown):v is RotaObjetivosWilddraw|undefined{
 if(v===undefined)return true;
 if(!v||typeof v!=="object")return false;
 const r=v as RotaObjetivosWilddraw;
 if(!Number.isInteger(r.raiz)||r.raiz<0||r.raiz>0xffffffff||!TODOS.includes(r.atual)||!Array.isArray(r.usados)||r.usados.length<1||r.usados.length>4||!r.usados.every(id=>TODOS.includes(id))||new Set(r.usados).size!==r.usados.length||r.usados.at(-1)!==r.atual||!Number.isInteger(r.segredos)||r.segredos<0||r.segredos>4)return false;
 const e=r.escolha;
 return e===undefined||!!e&&Array.isArray(e.opcoes)&&e.opcoes.length===2&&new Set(e.opcoes).size===2&&e.opcoes.every(id=>COMUNS.includes(id)&&!r.usados.includes(id))&&Number.isInteger(e.indice)&&e.indice>=0&&e.indice<2&&Number.isInteger(e.autor)&&e.autor>=0&&e.autor<8;
}
export function validarSegredoRotaQuadroWilddraw(v:unknown):v is SegredoRotaWilddraw|undefined{
 if(v===undefined)return true;
 if(!v||typeof v!=="object")return false;
 const s=v as SegredoRotaWilddraw;
 return TIPOS_SEGREDOS.includes(s.tipo)&&s.titulo===TITULOS_SEGREDOS[s.tipo]&&Number.isSafeInteger(s.premio)&&s.premio>=9&&s.premio<=18&&s.revelado===true&&Array.isArray(s.ganhadores)&&s.ganhadores.length>=1&&s.ganhadores.length<=8&&s.ganhadores.every(i=>Number.isInteger(i)&&i>=0&&i<8)&&Array.isArray(s.bases)&&s.bases.length===0&&s.ponto===undefined;
}
