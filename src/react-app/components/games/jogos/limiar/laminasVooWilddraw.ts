
import {VISUAL_LANTERNA} from "./poderLanternaWilddraw.ts";
import {EFEITO_PONTE_LAMINAS} from "./poderPonteLaminasWilddraw.ts";
import {EFEITO_GUARDA_ENTRADA} from "./poderGuardaEntradaWilddraw.ts";
import {EFEITO_LAMINA_FENDA} from "./poderLaminaFendaWilddraw.ts";
import {EFEITO_ELIXIR_ESTILHACOS} from "./poderElixirEstilhacosWilddraw.ts";
import {EFEITO_LAMINA_COLHEITA} from "./poderLaminaColheitaWilddraw.ts";
import {EFEITO_LAMINA_RESPOSTA} from "./poderLaminaRespostaWilddraw.ts";
import {LAMINA_ESCRITA,LAMINA_IRMA,LAMINA_TEMPERA} from "./visuaisLaminaWilddraw.ts";

export type TipoLaminaVoo="lanterna"|"ponte"|"guarda"|"fenda"|"estilhacos"|"colheita"|"resposta"|"elemental";
export const PERFIS_LAMINA_VOO={
 lanterna:{n:1,aco:"#bbe3ed",punho:"#d99a51",luz:"#89f4f8",tam:1.22,forma:"espada"},
 ponte:{n:2,aco:"#e0edf1",punho:"#a97658",luz:"#b8d9e6",tam:1.12,forma:"espada"},
 guarda:{n:6,aco:"#dbe9df",punho:"#b39858",luz:"#f5e6a4",tam:.88,forma:"espada"},
 fenda:{n:2,aco:"#e9f4ff",punho:"#9b835a",luz:"#a6d7f8",tam:1.28,forma:"espada"},
 estilhacos:{n:9,aco:"#e1caff",punho:"#ac82b0",luz:"#d8a8f4",tam:.72,forma:"estilhaco"},
 colheita:{n:1,aco:"#f3e5c5",punho:"#9b7145",luz:"#efb563",tam:1.36,forma:"foice"},
 resposta:{n:4,aco:"#f3e3d9",punho:"#a96d49",luz:"#f4a877",tam:1.08,forma:"espada"},
 elemental:{n:1,aco:"#d7e7e9",punho:"#b7a2a0",luz:"#b7eaff",tam:1.05,forma:"espada"},
} as const;
export function tipoLaminaVooWilddraw(visual=0,efeito=0,lamina=0):TipoLaminaVoo|undefined{
 if(efeito&EFEITO_LAMINA_RESPOSTA)return "resposta";
 if(efeito&EFEITO_LAMINA_COLHEITA)return "colheita";
 if(efeito&EFEITO_ELIXIR_ESTILHACOS)return "estilhacos";
 if(efeito&EFEITO_LAMINA_FENDA)return "fenda";
 if(efeito&EFEITO_GUARDA_ENTRADA)return "guarda";
 if(efeito&EFEITO_PONTE_LAMINAS)return "ponte";
 if(visual&VISUAL_LANTERNA)return "lanterna";
 return lamina?"elemental":undefined;
}
type Ponto={x:number;y:number};
type PontoAltura=Ponto&{z:number};
type Lamina=PontoAltura&{a:number;tam:number;fio:string;aco:string;punho:string;forma:"espada"|"foice"|"estilhaco";rastro: {a:PontoAltura;b:PontoAltura;raio:number;op:number}[]};
type Marca=PontoAltura&{a:number;tam:number;cor:string};
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const suavizar=(v:number)=>{v=clamp(v);return v*v*(3-2*v);};
const lerp=(a:number,b:number,f:number)=>a+(b-a)*f;
export const DURACAO_LAMINA_VOO=.94;

/** Snapshots of enemies that the actual area attack hit, sorted once, not chased by invented targets. */
export function alvosDaLaminaWilddraw(origem:Ponto,impacto:Ponto,r:number,afetados:readonly Ponto[],radial:boolean){
 const dentro=afetados.filter(a=>Number.isFinite(a.x+a.y)&&Math.hypot(a.x-impacto.x,a.y-impacto.y)<=r+.05).sort((a,b)=>Math.hypot(a.x-impacto.x,a.y-impacto.y)-Math.hypot(b.x-impacto.x,b.y-impacto.y));
 if(radial||dentro.length)return dentro.slice(0,9).map(a=>({x:a.x,y:a.y}));
 // Quadro antigo: não traz a lista; preserva o ponto do ataque direcionado.
 return Number.isFinite(impacto.x+impacto.y)&&Number.isFinite(origem.x+origem.y)?[{...impacto}]:[];
}
/** Flight is purely presentational. A landed hit never changes engine HP, RNG or timing. */
export function poseLaminaVooWilddraw(tipo:TipoLaminaVoo,t:number,origem:Ponto,alvos:readonly Ponto[],r:number,bits=0,cores:readonly string[]=[],carga=1){
 const p=PERFIS_LAMINA_VOO[tipo],irma=!!(bits&LAMINA_IRMA),tempera=!!(bits&LAMINA_TEMPERA),escrita=!!(bits&LAMINA_ESCRITA),
  nBase=p.n+(irma?1:0),n=carga>18?Math.min(nBase,2):carga>8?Math.min(nBase,4):nBase;
 const laminas:Lamina[]=[],cortes:Marca[]=[],centelhas:Marca[]=[];
 const alvoPadrao=(i:number)=>({x:origem.x+Math.cos(i*Math.PI*2/n)*Math.max(.5,r*.78),y:origem.y+Math.sin(i*Math.PI*2/n)*Math.max(.5,r*.78)});
 for(let i=0;i<n;i++){
  const alvo=alvos[i%Math.max(1,alvos.length)]??alvoPadrao(i),dx=alvo.x-origem.x,dy=alvo.y-origem.y,d=Math.hypot(dx,dy),
    a=Math.atan2(dy,dx),normalX=-Math.sin(a),normalY=Math.cos(a),lado=i%2===0?1:-1,idade=t-i*.018,
    voo=Math.max(.16,Math.min(.34,.16+d*.021)),cruzado=(!alvos.length||n===1)?0:lado*Math.min(.42,d*.14),
    fio=tempera?"#ffca76":escrita&&cores.length?cores[i%cores.length]:p.luz;
  const traj=(v:number):PontoAltura=>{
   const u=clamp(v),f=.12*u+.88*suavizar(u),curva=Math.sin(Math.PI*u)*cruzado;
   return {x:lerp(origem.x,alvo.x,f)+normalX*curva,y:lerp(origem.y,alvo.y,f)+normalY*curva,z:.60+.48*Math.sin(Math.PI*u)};
  };
  if(idade<0)continue;
  const u=clamp(idade/voo);
  if(idade<voo){
   const q=traj(u),q1=traj(u-.015),q2=traj(u+.015),ang=Math.atan2(q2.y-q1.y,q2.x-q1.x),rastro:Lamina["rastro"]=[];
   for(let j=0;j<(carga>8?3:6);j++){
    const f=j/(carga>8?3:6),f2=(j+1)/(carga>8?3:6),a=traj(u-f*.34),b=traj(u-f2*.34);
    if(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)>.004)rastro.push({a,b,raio:.095*(1-f)*p.tam,op:1-f});
   }
   laminas.push({...q,a:ang,tam:p.tam*(.75+.25*suavizar(u*4)),fio,aco:p.aco,punho:p.punho,forma:p.forma,rastro});
  }else{
   const f=clamp((idade-voo)/.40),op=1-suavizar(f);
   if(op>.01){
    const arco=a+lado*(f-.35)*Math.PI*1.35,dist=Math.min(r*.46,.68),z=.43+.22*Math.sin(Math.PI*f);
    const q={x:alvo.x+Math.cos(arco)*dist*.8,y:alvo.y+Math.sin(arco)*dist*.8,z};
    if(f<.70)laminas.push({...q,a:arco+lado*Math.PI*.5,tam:p.tam*op,fio,aco:p.aco,punho:p.punho,forma:p.forma,rastro:[]});
    for(let k=0;k<(carga>8?3:6);k++){
      const b=arco-lado*k*.24,rx=dist*(.86+.14*f),tam=.12*op*(1-k*.09);
      cortes.push({x:alvo.x+Math.cos(b)*rx,y:alvo.y+Math.sin(b)*rx,z:.25+.08*k,a:b+Math.PI/2,tam,cor:fio});
    }
    const n=carga>8?2:5;
    for(let k=0;k<n;k++){
      const b=k*Math.PI*2/n+a,dist=r*(.14+.48*(1-(1-f)**2));
      centelhas.push({x:alvo.x+Math.cos(b)*dist,y:alvo.y+Math.sin(b)*dist,z:.08+.66*4*f*(1-f),a:b,tam:.075*op,cor:tempera?"#ffe5a3":fio});
    }
   }
  }
 }
 return {laminas,cortes,centelhas,invocacao:(1-clamp(t/.16))**2,perfil:p};
}
