import {chaveEconomiaWilddraw,lockEconomiaPadraoWilddraw,type LockEconomiaWilddraw} from "./lockEconomiaWilddraw.ts";

export const MODOS_PREMIOS_WILDDRAW={
 campanha:{nome:"Campanha",reliquia:"Selo dos Portais",etapas:[1,3,6],pontos:3000,titulo:"Guardião das Travessias",cor:"#7cc6a0"},
 sentinela:{nome:"Sentinela",reliquia:"Rosácea da Vigília",etapas:[1,5,10],pontos:2500,titulo:"Muralha Viva",cor:"#8abbae"},
 cerco:{nome:"Cerco",reliquia:"Estandarte da Resistência",etapas:[1,5,10],pontos:3000,titulo:"Último Bastião",cor:"#e0a676"},
 objetivos:{nome:"Jornada de objetivos",reliquia:"Bússola dos Caminhos",etapas:[1,2,4],pontos:1600,titulo:"Mestre das Encruzilhadas",cor:"#91c8df"},
 relicario:{nome:"Relicário",reliquia:"Chave dos Dez Selos",etapas:[2,5,10],pontos:1800,titulo:"Portador da Chave",cor:"#baa3e6"},
 arena:{nome:"Arena PvE",reliquia:"Laurel do Coliseu",etapas:[1,2,3],pontos:1200,titulo:"Campeão da Arena",cor:"#e0c57b"},
} as const;
export type ModoPremioWilddraw=keyof typeof MODOS_PREMIOS_WILDDRAW;
type S=Pick<Storage,"getItem"|"setItem">&Partial<Pick<Storage,"key"|"length"|"removeItem">>;
type Marca={etapas:number;pontos:number;maestria:boolean};
type Livro={v:1;marcas:Partial<Record<ModoPremioWilddraw,Marca>>};
export type Prova=Marca&{conta:number;modo:ModoPremioWilddraw;partida:string};
export type Ambiente={storage?:S;lock?:LockEconomiaWilddraw};
const modos=Object.keys(MODOS_PREMIOS_WILDDRAW) as ModoPremioWilddraw[];
const niveis=[{raridade:"comum",metal:"Cobre",moedas:10},{raridade:"incomum",metal:"Prata",moedas:25},{raridade:"rara",metal:"Ouro",moedas:50},{raridade:"épica",metal:"Estelar",moedas:80}] as const;
export const contaValida=(n:unknown):n is number=>typeof n==="number"&&Number.isSafeInteger(n)&&n>0;
export const inteiro=(n:unknown,max:number):n is number=>typeof n==="number"&&Number.isSafeInteger(n)&&n>=0&&n<=max;
const modoValido=(m:unknown):m is ModoPremioWilddraw=>typeof m==="string"&&modos.includes(m as ModoPremioWilddraw);
export const idValido=(p:unknown):p is string=>typeof p==="string"&&/^[0-9a-f]{32}$/.test(p);
export const storagePadrao=():S|undefined=>{try{return globalThis.localStorage;}catch{return undefined;}};
const chave=(c:number)=>"nord:wilddraw:premios-modos:v1:"+c;
const prefixo=(c:number)=>"nord:wilddraw:premios-modos-pendentes:v1:"+c+":";
export const chavePendente=(p:Prova)=>prefixo(p.conta)+p.modo+":"+p.partida;
export const maxEtapas=1000000,maxPontos=100000000;
const marcaValida=(m:unknown):m is Marca=>{
 if(!m||typeof m!=="object")return false;const v=m as Marca;
 return Object.keys(v).length===3&&inteiro(v.etapas,maxEtapas)&&inteiro(v.pontos,maxPontos)&&typeof v.maestria==="boolean";
};
export function provaValida(p:unknown):p is Prova{
 if(!p||typeof p!=="object")return false;const v=p as Prova;
 return Object.keys(v).length===6&&contaValida(v.conta)&&modoValido(v.modo)&&idValido(v.partida)&&marcaValida({etapas:v.etapas,pontos:v.pontos,maestria:v.maestria})&&v.etapas>0&&(!v.maestria||v.etapas>=MODOS_PREMIOS_WILDDRAW[v.modo].etapas[2]&&v.pontos>=MODOS_PREMIOS_WILDDRAW[v.modo].pontos);
}
function lerLivro(conta:number,s:Pick<Storage,"getItem">):Livro|null{
 if(!contaValida(conta))return null;
 try{const raw=s.getItem(chave(conta)),l:unknown=raw===null?{v:1,marcas:{}}:JSON.parse(raw);if(!l||typeof l!=="object")return null;
 const v=l as Livro;if(v.v!==1||Object.keys(v).length!==2||!v.marcas||typeof v.marcas!=="object"||Array.isArray(v.marcas))return null;
 for(const [m,a] of Object.entries(v.marcas)){if(!modoValido(m)||!marcaValida(a)||a.etapas<1||a.maestria&&(a.etapas<MODOS_PREMIOS_WILDDRAW[m].etapas[2]||a.pontos<MODOS_PREMIOS_WILDDRAW[m].pontos))return null;}return v;
 }catch{return null;}
}
const niveisDe=(modo:ModoPremioWilddraw,m?:Marca)=>m?MODOS_PREMIOS_WILDDRAW[modo].etapas.filter(n=>m.etapas>=n).length+Number(m.maestria):0;
export function premiosModosWilddraw(conta?:number,s:Pick<Storage,"getItem">|undefined=storagePadrao()){
 const l=contaValida(conta)&&s?lerLivro(conta,s):null;
 return modos.map(modo=>{const p=MODOS_PREMIOS_WILDDRAW[modo],m=l?.marcas[modo],quantidade=niveisDe(modo,m);
  return {modo,...p,recorde:m?.etapas??0,melhorPontuacao:m?.pontos??0,quantidade,premios:niveis.map((n,i)=>({...n,id:modo+"-"+i,nome:p.reliquia+" · "+n.metal,moedas:n.moedas+2*p.etapas[Math.min(i,2)],meta:i<3?p.etapas[i]:p.etapas[2],obtido:i<quantidade,medirPontos:i===3?p.pontos:undefined}))};
 });
}
export const saldoPremiosModosWilddraw=(conta:number,s:Pick<Storage,"getItem">)=>premiosModosWilddraw(conta,s).reduce((n,m)=>n+m.premios.filter(p=>p.obtido).reduce((t,p)=>t+p.moedas,0),0);
export const temMaestriaModoWilddraw=(conta:number,modo:ModoPremioWilddraw,s:Pick<Storage,"getItem">|undefined=storagePadrao())=>!!s&&!!lerLivro(conta,s)?.marcas[modo]?.maestria;
export function combinar(a:Marca|undefined,b:Marca):Marca{return {etapas:Math.max(a?.etapas??0,b.etapas),pontos:Math.max(a?.pontos??0,b.pontos),maestria:!!(a?.maestria||b.maestria)};}

export async function guardar(p:Prova,s:S,lock:LockEconomiaWilddraw){
 if(!provaValida(p))return false;
 try{return await lock(chaveEconomiaWilddraw(p.conta),()=>{const l=lerLivro(p.conta,s);if(!l)return false;
  const marca=combinar(l.marcas[p.modo],p);
  if(JSON.stringify(l.marcas[p.modo])===JSON.stringify(marca))return true;
  const novo:Livro={v:1,marcas:{...l.marcas,[p.modo]:marca}};
  try{s.setItem(chave(p.conta),JSON.stringify(novo));}catch{/* resposta perdida é conferida */}
  const confirmada=lerLivro(p.conta,s)?.marcas[p.modo];
  if(!confirmada||JSON.stringify(confirmada)!==JSON.stringify(marca))return false;
  try{globalThis.window?.dispatchEvent(new CustomEvent("nord:wilddraw:reforcos:alterados",{detail:p.conta}));}catch{/* já salvo */}
  return true;
 });}catch{return false;}
}
export async function recuperarPremiosModosWilddraw(conta?:number,amb:Ambiente={}){
 const s=amb.storage??storagePadrao(),lock=amb.lock??lockEconomiaPadraoWilddraw();if(!contaValida(conta)||!s||!lock)return;
 const chaves:string[]=[];for(let i=0;i<(s.length??0)&&chaves.length<128;i++){const k=s.key?.(i);if(k?.startsWith(prefixo(conta)))chaves.push(k);}
 for(const k of chaves){try{const raw=s.getItem(k),p:unknown=JSON.parse(raw??"null");if(!provaValida(p)||p.conta!==conta||k!==chavePendente(p))continue;if(await guardar(p,s,lock)&&s.getItem(k)===raw)s.removeItem?.(k);}catch{/* preserva pendência */}}
}
