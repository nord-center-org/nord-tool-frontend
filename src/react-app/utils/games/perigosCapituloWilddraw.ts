import type { BiomaLimiar, Ponto } from "./limiar.ts";
export type TipoPerigoWilddraw="espinhos"|"gelo"|"brasas"|"mecanismo";
export type FasePerigoWilddraw="dormindo"|"aviso"|"ativo"|"desarmado";
export type PerigoCapituloWilddraw=Ponto&{
  id:number;tipo:TipoPerigoWilddraw;raio:number;controle:Ponto;desarme:number;desarmado:boolean;atraso:number;
};
const FAMILIAS:Record<BiomaLimiar,TipoPerigoWilddraw>={
 jardim:"espinhos",geada:"gelo",eclipse:"mecanismo","brejo-sinos":"espinhos","costa-afundada":"gelo",
 "mina-ambar":"mecanismo","desfiladeiro-sal":"gelo","forja-submersa":"brasas","picos-vidro":"gelo","deserto-cinza":"brasas",
 "falesias-cobre":"mecanismo","biblioteca-viva":"mecanismo","campo-esporos":"espinhos","bosque-invertido":"espinhos",
 "bastilha-trovao":"mecanismo","recife-madreperola":"espinhos","salao-espelhos":"mecanismo","pomar-celeste":"espinhos","vale-ossadas":"espinhos","cratera-rubra":"brasas",
};
export const PERFIL_PERIGO_WILDDRAW={
 espinhos:{nome:"Espinhos",raio:1.0,dormindo:390,aviso:96,ativo:135,pulso:48,dano:5,mob:5,movimento:1,cor:"#ebb86d"},
 gelo:{nome:"Gelo quebradiço",raio:1.2,dormindo:360,aviso:108,ativo:180,pulso:60,dano:2,mob:3,movimento:.62,cor:"#9edbfa"},
 brasas:{nome:"Brasas eruptivas",raio:1.15,dormindo:420,aviso:120,ativo:144,pulso:48,dano:7,mob:7,movimento:1,cor:"#ff9a54"},
 mecanismo:{nome:"Mecanismo rúnico",raio:1.10,dormindo:390,aviso:110,ativo:120,pulso:54,dano:6,mob:6,movimento:1,cor:"#d6b5f2"},
} as const;
type PerfilPerigoVisualWilddraw={nome:string;material:string;sombra:string;luz:string};
const pv=(nome:string,material:string,sombra:string,luz:string):PerfilPerigoVisualWilddraw=>({nome,material,sombra,luz});
const VISUAL_PERIGO:Record<BiomaLimiar,PerfilPerigoVisualWilddraw>={
 jardim:pv("Espinhos de raiz","#84613a","#3b4932","#e9bc6c"),
 geada:pv("Agulhas de geada","#64869d","#304662","#b9eaff"),
 eclipse:pv("Selo do eclipse","#755a94","#30283f","#dab5ff"),
 "brejo-sinos":pv("Estacas de junco","#96774a","#4f432c","#f4c47c"),
 "costa-afundada":pv("Estilhaços da maré","#6caca4","#254d59","#b3ffff"),
 "mina-ambar":pv("Selo fossilizado","#b7863f","#503e29","#ffdc8e"),
 "desfiladeiro-sal":pv("Agulhas de sal","#b9a99a","#635d59","#fff4c6"),
 "forja-submersa":pv("Válvulas de brasa","#ad633e","#52362d","#ffbf67"),
 "picos-vidro":pv("Lascas de vidro","#739bb9","#3b566a","#c7f7ff"),
 "deserto-cinza":pv("Fumarolas de cinza","#7b645f","#493935","#ff9b58"),
 "falesias-cobre":pv("Bornes de cobre","#a86b45","#684839","#b1fff0"),
 "biblioteca-viva":pv("Selos do arquivo","#877147","#443e2e","#ffdfa2"),
 "campo-esporos":pv("Esporos espinhentos","#946b92","#47404d","#d7f69d"),
 "bosque-invertido":pv("Raízes invertidas","#785d95","#432f50","#d4f29f"),
 "bastilha-trovao":pv("Eletrodos da bastilha","#6583a1","#3a4a62","#b5e3ff"),
 "recife-madreperola":pv("Espinhos de coral","#b78a98","#705b72","#ffdfd4"),
 "salao-espelhos":pv("Runas refratadas","#93a3b3","#526272","#e4f9ff"),
 "pomar-celeste":pv("Espinhos florais","#a08b56","#575235","#ffe4a2"),
 "vale-ossadas":pv("Dentes sepultados","#b6ab91","#60594d","#f0dfb0"),
 "cratera-rubra":pv("Veios de magma","#a34936","#4a2d30","#ff8646"),
};
export function perfilPerigoVisualWilddraw(bioma:string){return VISUAL_PERIGO[bioma as BiomaLimiar]??VISUAL_PERIGO.jardim;}
const dist=(a:Ponto,b:Ponto)=>Math.hypot(a.x-b.x,a.y-b.y);
export const TICKS_DESARME_WILDDRAW=84;
const RAIO_CONTROLE=.78;
export function tipoPerigoBiomaWilddraw(bioma:BiomaLimiar){return FAMILIAS[bioma];}
function hash(seed:number,texto:string){let h=(seed>>>0)^0x9e3779b9;for(let i=0;i<texto.length;i++){h=Math.imul(h^texto.charCodeAt(i),0x45d9f3b);h^=h>>>16;}return h>>>0;}
type Zona=Ponto&{raio:number};
type Terreno={pontos:readonly Ponto[];anda:(p:Ponto,r:number)=>boolean;entrada:readonly Ponto[];objetivos:readonly Zona[]};
export function criarPerigosCapituloWilddraw(capitulo:number,semente:number,bioma:BiomaLimiar,t:Terreno):PerigoCapituloWilddraw[]{
 const tipo=tipoPerigoBiomaWilddraw(bioma),perfil=PERFIL_PERIGO_WILDDRAW[tipo],r=perfil.raio;
 const longe=(p:Ponto,folga:number)=>t.entrada.every(e=>dist(e,p)>4+folga)&&t.objetivos.every(o=>dist(o,p)>o.raio+folga+1.35);
 const livres=t.pontos.filter(p=>longe(p,r)&&t.anda(p,r+.65)&&[0,1,2,3].every(i=>{
   const a=i*Math.PI/2,q={x:p.x+Math.cos(a)*(r+.72),y:p.y+Math.sin(a)*(r+.72)};return t.anda(q,.3);
 }));
 const perigos:PerigoCapituloWilddraw[]=[];
 for(let id=0;id<(capitulo===1?1:2);id++){
   const candidatos=livres.filter(p=>perigos.every(o=>dist(o,p)>o.raio+r+3.45&&dist(o.controle,p)>r+1.8));
   if(!candidatos.length)break;
   const inicio=hash(semente,bioma+":"+capitulo+":"+id)%candidatos.length;
   for(let i=0;i<Math.min(96,candidatos.length);i++){
     const p=candidatos[(inicio+i)%candidatos.length];
     const controles=t.pontos.filter(q=>{const d=dist(q,p);return d>r+1.0&&d<r+2.0&&longe(q,1)&&t.anda(q,.5)&&perigos.every(o=>dist(o,q)>o.raio+1.5&&dist(o.controle,q)>1.5);});
     if(!controles.length)continue;
     const controle=controles[hash(semente,bioma+":alavanca:"+capitulo+":"+id)%controles.length];
     perigos.push({x:p.x,y:p.y,id,tipo,raio:r,controle:{x:controle.x,y:controle.y},desarme:0,desarmado:false,atraso:hash(semente,bioma+":tempo:"+capitulo+":"+id)%105});
     break;
   }
 }
 return perigos;
}
export function fasePerigoWilddraw(p:PerigoCapituloWilddraw,tempo:number):{fase:FasePerigoWilddraw;progresso:number;pulso:boolean}{
 if(p.desarmado)return {fase:"desarmado",progresso:1,pulso:false};
 const c=PERFIL_PERIGO_WILDDRAW[p.tipo],total=c.dormindo+c.aviso+c.ativo,agora=(Math.max(0,tempo)+p.atraso)%total;
 if(agora<c.dormindo)return {fase:"dormindo",progresso:agora/c.dormindo,pulso:false};
 if(agora<c.dormindo+c.aviso)return {fase:"aviso",progresso:(agora-c.dormindo)/c.aviso,pulso:false};
 const t=agora-c.dormindo-c.aviso;
 return {fase:"ativo",progresso:t/c.ativo,pulso:t%c.pulso===0};
}
type Ator=Ponto&{hp:number};
export function atualizarDesarmePerigoWilddraw(p:PerigoCapituloWilddraw,jogadores:readonly Ator[]){
 if(p.desarmado)return false;
 if(jogadores.some(j=>j.hp>0&&dist(j,p.controle)<=RAIO_CONTROLE))p.desarme=Math.min(TICKS_DESARME_WILDDRAW,p.desarme+1);
 else p.desarme=Math.max(0,p.desarme-2);
 if(p.desarme<TICKS_DESARME_WILDDRAW)return false;
 p.desarmado=true;return true;
}
export function perigoEmPontoWilddraw(perigos:readonly PerigoCapituloWilddraw[]|undefined,p:Ponto,tempo:number){
 return perigos?.find(a=>dist(a,p)<=a.raio&&fasePerigoWilddraw(a,tempo).fase==="ativo");
}
export function fatorMovimentoPerigoWilddraw(perigos:readonly PerigoCapituloWilddraw[]|undefined,p:Ponto,tempo:number){
 return perigoEmPontoWilddraw(perigos,p,tempo)?.tipo==="gelo"?PERFIL_PERIGO_WILDDRAW.gelo.movimento:1;
}
export function pontoSeguroPerigosWilddraw(perigos:readonly PerigoCapituloWilddraw[]|undefined,p:Ponto){
 return !(perigos?.some(a=>dist(a,p)<a.raio+.7||dist(a.controle,p)<1.3)??false);
}
export function perigoProximoWilddraw(perigos:readonly PerigoCapituloWilddraw[]|undefined,p:Ponto,tempo:number){
 for(const a of perigos??[]){
   if(a.desarmado)continue;
   if(dist(a.controle,p)<=1.10)return {texto:"Desarmar "+Math.floor(100*a.desarme/TICKS_DESARME_WILDDRAW)+"%",tipo:a.tipo};
   if(dist(a,p)<=a.raio+1.25){const fase=fasePerigoWilddraw(a,tempo).fase;if(fase==="aviso"||fase==="ativo")return{texto:PERFIL_PERIGO_WILDDRAW[a.tipo].nome+" · "+(fase==="aviso"?"Cuidado":"Ativo"),tipo:a.tipo};}
 }
 return undefined;
}

/** Limite da mensagem remota: impede estados de armadilhas inválidos ou listas sem limite. */
export function validarPerigosQuadroWilddraw(valor:unknown):valor is PerigoCapituloWilddraw[]|undefined{
 if(valor===undefined)return true;
 if(!Array.isArray(valor)||valor.length>2)return false;
 const ponto=(p:unknown):p is Ponto=>!!p&&typeof p==="object"&&"x"in p&&"y"in p&&typeof p.x==="number"&&typeof p.y==="number"&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=28&&p.y>=0&&p.y<=18;
 return valor.every(p=>{
   if(!ponto(p)||!("tipo"in p)||typeof p.tipo!=="string"||!Object.prototype.hasOwnProperty.call(PERFIL_PERIGO_WILDDRAW,p.tipo))return false;
   const a=p as PerigoCapituloWilddraw;
   return Number.isSafeInteger(a.id)&&a.id>=0&&a.id<2&&a.raio===PERFIL_PERIGO_WILDDRAW[a.tipo].raio&&ponto(a.controle)&&Number.isInteger(a.desarme)&&a.desarme>=0&&a.desarme<=TICKS_DESARME_WILDDRAW&&typeof a.desarmado==="boolean"&&Number.isInteger(a.atraso)&&a.atraso>=0&&a.atraso<105;
 });
}