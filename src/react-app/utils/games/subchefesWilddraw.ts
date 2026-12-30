export { type EspecialSubchefeWilddraw } from "./contratosSubchefesWilddraw.ts";
import { type EspecialSubchefeWilddraw } from "./contratosSubchefesWilddraw.ts";
import type {BiomaLimiar,Ponto} from "./tiposEstadoLimiarWilddraw.ts";
import type {Elemento} from "./cartasLimiar.ts";
type Forma="corte"|"anel"|"zona"|"trilho"|"cruz"|"ilhas"|"rajada";
type Efeito="repelir"|"atrair"|"reforco";
export type GolpeSubchefeWilddraw={nome:string;forma:Forma;r:number;largura:number;preparo:number;recuperacao:number;intervalo:number;dano:number;elemento?:Elemento;efeito?:Efeito};
const g=(nome:string,forma:Forma,r:number,largura:number,preparo:number,intervalo:number,dano:number,elemento?:Elemento,efeito?:Efeito):GolpeSubchefeWilddraw=>
 ({nome,forma,r,largura,preparo,recuperacao:24,intervalo,dano,elemento,efeito});
/** Dois golpes alternados por criatura, definidos pelo desenho, alcance e consequência do seu modelo. */
export const SUBCHEFES_WILDDRAW={
 jardim:[g("Foices do claustro","corte",4.2,.85,38,112,23,undefined,"repelir"),g("Sementes espinhosas","ilhas",1.5,2.1,46,134,19,undefined,"reforco")],
 geada:[g("Dutos congelados","trilho",7.6,.68,42,120,22,"gelo"),g("Halo de geada","anel",4.2,2.1,47,138,23,"gelo")],
 eclipse:[g("Garras da esfinge","corte",3.9,1.15,37,110,24,undefined),g("Monólitos da penumbra","cruz",4.1,.63,49,145,21,"névoa")],
 "brejo-sinos":[g("Três gargantas","rajada",7.2,.34,40,118,14,"névoa"),g("Sinos no lodo","zona",2.2,0,48,136,23,"névoa","atrair")],
 "costa-afundada":[g("Pinça do naufrágio","corte",4.6,.62,42,126,28,undefined,"repelir"),g("Maré de costado","trilho",8.2,1.1,48,146,20,"gelo","repelir")],
 "mina-ambar":[g("Trilhos do guincho","trilho",8.4,.83,44,130,24,undefined,"atrair"),g("Geodos de âmbar","ilhas",1.6,2.5,48,142,22,"faísca")],
 "desfiladeiro-sal":[g("Arco peregrino","cruz",4.9,.7,47,136,23,undefined),g("Estilhaços de sal","rajada",8.1,.28,41,118,13,undefined)],
 "forja-submersa":[g("Salto hidráulico","zona",2.6,0,44,126,24,"brasa","repelir"),g("Anel de vapor","anel",4.8,2.4,49,146,22,"brasa")],
 "picos-vidro":[g("Vãos da ponte","ilhas",1.4,2.8,46,138,24,"gelo"),g("Fratura de cristal","trilho",9.2,.52,40,118,24,"gelo")],
 "deserto-cinza":[g("Pás da fuligem","anel",4.4,1.5,41,124,23,"névoa"),g("Cortina de cinza","rajada",8.6,.47,45,140,12,"névoa")],
 "falesias-cobre":[g("Cabos do guindaste","cruz",4.6,.52,43,125,24,"faísca","atrair"),g("Carga suspensa","zona",2.1,0,50,145,26,undefined)],
 "biblioteca-viva":[g("Lombadas partidas","corte",3.7,1.24,38,116,22,undefined),g("Páginas vivas","rajada",7.8,.23,46,140,15,"névoa","reforco")],
 "campo-esporos":[g("Anéis miceliais","anel",4.7,2.7,43,130,21,"névoa"),g("Nuvens de esporos","ilhas",1.9,2.3,51,148,22,"névoa","reforco")],
 "bosque-invertido":[g("Pendões em queda","ilhas",1.8,2.6,40,120,23,undefined,"repelir"),g("Raízes suspensas","cruz",4.2,.79,47,140,21,"névoa")],
 "bastilha-trovao":[g("Investida do aríete","trilho",8.9,.96,38,116,27,undefined,"repelir"),g("Quatro para-raios","cruz",5.2,.48,50,150,24,"faísca")],
 "recife-madreperola":[g("Tentáculos da ânfora","anel",4.3,1.7,43,128,22,undefined,"atrair"),g("Conchas cortantes","rajada",7.4,.42,45,136,14,"gelo")],
 "salao-espelhos":[g("Reflexos cruzados","cruz",4.7,.58,45,130,22,"névoa"),g("Duplo do reflexo","ilhas",1.65,2.9,49,145,23,"névoa")],
 "pomar-celeste":[g("Fuso da prensa","zona",2.35,0,46,137,25,undefined,"repelir"),g("Volante da colheita","corte",4.5,.98,40,120,23,undefined,"reforco")],
 "vale-ossadas":[g("Mordida da falha","corte",4.1,.59,35,108,26,undefined),g("Espinhos fósseis","trilho",8.3,.56,44,131,24,undefined)],
 "cratera-rubra":[g("Cauda da caldeira","corte",4.7,1.08,39,119,26,"brasa","repelir"),g("Fendas incandescentes","ilhas",2.0,2.7,52,150,25,"brasa")],
} as const satisfies Record<BiomaLimiar,readonly [GolpeSubchefeWilddraw,GolpeSubchefeWilddraw]>;

type FormaHit={tipo:"disco";centro:Ponto;r:number;interno?:number}|{tipo:"poligono";pontos:Ponto[]};
const somar=(p:Ponto,x:number,y:number):Ponto=>({x:p.x+x,y:p.y+y});
const perto=(a:Ponto,b:Ponto)=>Math.hypot(a.x-b.x,a.y-b.y);
const angulos=[-2,-1,0,1,2] as const;
export const golpeSubchefeWilddraw=(bioma:BiomaLimiar,indice:0|1):GolpeSubchefeWilddraw=>SUBCHEFES_WILDDRAW[bioma][indice];
export function alcanceEspecialSubchefeWilddraw(golpe:GolpeSubchefeWilddraw){
 return golpe.forma==="corte"||golpe.forma==="anel"?golpe.r+.5:golpe.forma==="trilho"||golpe.forma==="rajada"?golpe.r:8.5;
}
export const direcoesRajadaSubchefeWilddraw=(g:GolpeSubchefeWilddraw,a:number)=>angulos.map(i=>a+i*g.largura);
export function areasEspecialSubchefeWilddraw(g:GolpeSubchefeWilddraw,e:Pick<EspecialSubchefeWilddraw,"origem"|"alvo">,dx:number,dy:number):FormaHit[]{
 const a=Math.atan2(dy,dx),o=e.origem,t=e.alvo,r=g.r,w=g.largura;
 const p=(base:Ponto,x:number,y:number)=>somar(base,dx*x-dy*y,dy*x+dx*y);
 const ret=(base:Ponto,l:number,h:number,centrado=false):FormaHit=>({tipo:"poligono",pontos:[p(base,centrado?-l:0,-h),p(base,l,-h),p(base,l,h),p(base,centrado?-l:0,h)]});
 switch(g.forma){
  case "zona":return [{tipo:"disco",centro:t,r}];
  case "anel":return [{tipo:"disco",centro:o,r,interno:w}];
  case "ilhas":return [-1,1].map(k=>({tipo:"disco",centro:p(t,0,k*w/2),r}));
  case "trilho":return [ret(o,r,w)];
  case "cruz":return [ret(t,r,w,true),{tipo:"poligono",pontos:[p(t,-w,-r),p(t,w,-r),p(t,w,r),p(t,-w,r)]}];
  case "corte":return [{tipo:"poligono",pontos:[o,...Array.from({length:17},(_,i)=>somar(o,Math.cos(a-w+2*w*i/16)*r,Math.sin(a-w+2*w*i/16)*r))]}];
  case "rajada":return direcoesRajadaSubchefeWilddraw(g,a).map(ang=>{const x=Math.cos(ang),y=Math.sin(ang);return {tipo:"poligono",pontos:[somar(o,-y*.16,x*.16),somar(o,x*r-y*.16,y*r+x*.16),somar(o,x*r+y*.16,y*r-x*.16),somar(o,y*.16,-x*.16)]};});
 }
}
function dentroPoligono(p:Ponto,vs:readonly Ponto[]){
 let dentro=false;for(let i=0,j=vs.length-1;i<vs.length;j=i++){
  const a=vs[i],b=vs[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)dentro=!dentro;
 }return dentro;
}
export function acertouEspecialSubchefeWilddraw(areas:readonly FormaHit[],p:Ponto){
 return areas.some(a=>a.tipo==="disco"?perto(a.centro,p)<=a.r&&perto(a.centro,p)>=(a.interno??0):dentroPoligono(p,a.pontos));
}
export function linhasEspecialSubchefeWilddraw(areas:readonly FormaHit[]){
 const linhas:{x:number;y:number;tx:number;ty:number}[]=[];
 const contorno=(ps:Ponto[])=>{for(let i=0;i<ps.length;i++){const a=ps[i],b=ps[(i+1)%ps.length];linhas.push({x:a.x,y:a.y,tx:b.x,ty:b.y});}};
 for(const a of areas)if(a.tipo==="poligono")contorno(a.pontos);else{
  for(const r of [a.r,a.interno??0])if(r>0)contorno(Array.from({length:24},(_,i)=>somar(a.centro,Math.cos(i*Math.PI/12)*r,Math.sin(i*Math.PI/12)*r)));
 }
 return linhas;
}
export function validarEspecialSubchefeWilddraw(v:unknown):v is EspecialSubchefeWilddraw|undefined{
 if(v===undefined)return true;if(!v||typeof v!=="object")return false;
 const e=v as EspecialSubchefeWilddraw,p=(q:unknown)=>!!q&&typeof q==="object"&&Number.isFinite((q as Ponto).x)&&Number.isFinite((q as Ponto).y)&&(q as Ponto).x>=0&&(q as Ponto).x<=28&&(q as Ponto).y>=0&&(q as Ponto).y<=18;
 return (e.indice===0||e.indice===1)&&p(e.origem)&&p(e.alvo)&&typeof e.reforco==="boolean";
}
