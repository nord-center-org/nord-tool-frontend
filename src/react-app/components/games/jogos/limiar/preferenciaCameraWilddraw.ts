import { lerSessao } from "../../../../utils/sessao.ts";

export type CameraWilddraw={zoom:1|1.12|1.24;cinematica:boolean};
const CHAVE="nord:wilddraw:camera:v1";
const padrao:CameraWilddraw={zoom:1,cinematica:true};
type Loja=Pick<Storage,"getItem"|"setItem">;
const cache=new Map<string,CameraWilddraw>();
let contaAtiva:string|undefined;
const ouvintes=new Set<(c:CameraWilddraw,k:string)=>void>();
const lojaPadrao=()=>{try{return globalThis.localStorage;}catch{return undefined;}};
const chave=(id?:number)=>Number.isSafeInteger(id)&&id!>0?CHAVE+":"+id:CHAVE;
function chaveAtual(){
 if(!contaAtiva){try{contaAtiva=chave(lerSessao(globalThis.sessionStorage)?.usuario?.id);}catch{contaAtiva=CHAVE;}}
 return contaAtiva;
}
/** Games chama ao trocar de conta; Cena lê cache em cada frame, sem parse de sessão. */
export function definirContaCameraWilddraw(idUsuario?:number){contaAtiva=chave(idUsuario);}
export function validarCameraWilddraw(v:unknown):CameraWilddraw{
 const p=v as Partial<CameraWilddraw>|null;return {zoom:p?.zoom===1.12||p?.zoom===1.24?p.zoom:1,cinematica:p?.cinematica!==false};
}
function lerChave(k:string,loja:Loja|undefined){
 if(cache.has(k))return cache.get(k)!;
 let c=padrao;
 try{const raw=loja?.getItem(k)??(k!==CHAVE?loja?.getItem(CHAVE):null);c=validarCameraWilddraw(JSON.parse(raw??"null"));}catch{/* preferência antiga inválida */}
 cache.set(k,c);return c;
}
export function lerCameraWilddraw(idUsuario?:number,loja:Loja|undefined=lojaPadrao()):CameraWilddraw{
 return lerChave(idUsuario===undefined?chaveAtual():chave(idUsuario),loja);
}
export function salvarCameraWilddraw(v:CameraWilddraw,idUsuario?:number,loja:Loja|undefined=lojaPadrao()){
 const k=idUsuario===undefined?chaveAtual():chave(idUsuario),c=validarCameraWilddraw(v);cache.set(k,c);
 try{loja?.setItem(k,JSON.stringify(c));}catch{/* permanece nesta sessão */}
 ouvintes.forEach(f=>f(c,k));return c;
}
export function observarCameraWilddraw(f:(c:CameraWilddraw)=>void,idUsuario?:number){
 const k=idUsuario===undefined?chaveAtual():chave(idUsuario);
 const callback=(c:CameraWilddraw,alterada:string)=>{if(alterada===k)f(c);};
 ouvintes.add(callback);f(lerChave(k,lojaPadrao()));return()=>{ouvintes.delete(callback);};
}
globalThis.addEventListener?.("storage",(e:StorageEvent)=>{
 if(e.key===null||e.key===CHAVE){const chaves=[...cache.keys()];cache.clear();for(const k of chaves)ouvintes.forEach(f=>f(lerChave(k,lojaPadrao()),k));}
 else if(e.key.startsWith(CHAVE+":")){cache.delete(e.key);const k=e.key;ouvintes.forEach(f=>f(lerChave(k,lojaPadrao()),k));}
});
/** Foco pequeno e suave, sempre limitado para não esconder a arena; não toca a simulação. */
export function atualizarZoomCameraWilddraw(atual:number,preferencia:CameraWilddraw,boss:boolean,efeito:boolean,dt:number){
 const base=validarCameraWilddraw(preferencia),alvo=Math.min(1.3,base.zoom+(base.cinematica?(boss?.055:efeito?.035:0):0));
 const inicial=Number.isFinite(atual)?Math.max(1,Math.min(1.3,atual)):base.zoom;
 return inicial+(alvo-inicial)*(1-Math.exp(-Math.max(0,Math.min(.12,Number.isFinite(dt)?dt:0))/.36));
}

/** Ambos renderizadores usam os mesmos sinais de combate confirmados. O foco continua no
 * jogador local; um efeito distante de outro jogador nao desloca sua camera. */
export function sinaisCameraWilddraw(
 j:{x:number;y:number;hp:number}|undefined,
 mobs:readonly {x:number;y:number;vida:number;classe?:string}[],
 impactos:readonly {x:number;y:number;t:number;impactoCritico?:number}[],
 destaques:readonly {x:number;y:number;t:number;grau:number;forca:number}[],
){
 if(!j||j.hp<=0||!Number.isFinite(j.x)||!Number.isFinite(j.y))return {boss:false,especial:false};
 const perto=(p:{x:number;y:number})=>Math.hypot(p.x-j.x,p.y-j.y)<=8;
 const boss=mobs.some(m=>m.vida>0&&(m.classe==="chefe"||m.classe==="subchefe")&&perto(m));
 const especial=impactos.some(k=>Number.isFinite(k.impactoCritico)&&k.impactoCritico!>25&&k.t>=0&&k.t<.35&&perto(k))||
  destaques.some(k=>(k.grau>=2||k.forca>=45)&&k.t>=0&&k.t<.65&&perto(k));
 return {boss,especial};
}
