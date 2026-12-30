import * as T from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

export const TEMPOS_MANTIS={Caminhada:.90,Ataque:1.52,Morte:1.59} as const;
const ss=(x:number,a:number,b:number)=>T.MathUtils.smoothstep(x,a,b);
const pulso=(t:number,a:number,b:number,c:number,d:number)=>ss(t,a,b)*(1-ss(t,c,d));

export function controlarMantis(obj:T.Group){
  const p=(n:string)=>obj.getObjectByName("mantis:"+n)!;
  const corpo=p("corpo"),torax=p("torax"),abdomen=p("abdomen"),cabeca=p("cabeca");
  if(!corpo||!torax||!abdomen||!cabeca)return undefined;
  const caixa=new T.Box3();
  const lados=[-1,1].map(s=>({s,antena:p("antena:"+s),braco:p("braco:"+s),foice:p("foice:"+s),
    pernas:[0,1].map(i=>({i,perna:p("perna:"+s+":"+i),joelho:p("joelho:"+s+":"+i),tarso:p("tarso:"+s+":"+i)}))}));
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo),anda=mov==="Caminhada",golpe=mov==="Ataque",morte=mov==="Morte";
    const f=t*2*Math.PI/TEMPOS_MANTIS.Caminhada,ciclo=anda?Math.sin(f):0;
    const abre=golpe?pulso(t,.03,.34,.39,.56):0;
    const cruzaD=golpe?pulso(t,.36,.49,.54,.85):0,cruzaE=golpe?pulso(t,.57,.71,.78,1.19):0;
    const peso=golpe?pulso(t,.32,.65,.80,1.52):0;
    const falha=morte?pulso(t,0,.17,.24,.55):0;
    const cede=morte?ss(t,.18,.69):0,tomba=morte?ss(t,.45,1.12):0;
    const recolhe=morte?ss(t,.30,.73):0;
    const oscila=morte?Math.sin((t-.47)*19)*pulso(t,.47,.56,.70,1.55):0;
    corpo.position.set(.05*ciclo-.24*tomba,.83+(anda?.02*Math.cos(2*f):0)-.075*peso-.53*cede,-.08+.24*peso-.12*abre-.12*cede);
    corpo.rotation.set(.045*ciclo+.13*peso-.13*falha-.24*tomba,.10*ciclo+.27*(cruzaE-cruzaD),.047*ciclo+1.43*tomba+oscila*.06);
    torax.rotation.set(-.09*abre+.24*peso+.29*tomba,.34*(cruzaE-cruzaD),.07*oscila+.19*tomba);
    abdomen.rotation.set(-.12*ciclo+.24*peso-.34*cede,0,-.11*ciclo-.14*cede);
    cabeca.rotation.set(-.11*peso+.18*abre+.32*tomba,-.19*ciclo-.24*(cruzaE-cruzaD),-.17*tomba+.035*oscila);
    for(const {s,antena,braco,foice,pernas} of lados){
      const corta=s===1?cruzaD:cruzaE;
      antena.rotation.set(.13*(anda?Math.sin(2*f-s):0)+.37*abre-.42*peso+.44*tomba+.24*oscila,s*.13*cede,.19*s*tomba);
      braco.rotation.set(-.25*abre+1.12*corta-.43*tomba+.14*s*ciclo,s*(-.45*abre+.96*corta-.21*cede),s*(.36*abre-.44*corta+.17*tomba));
      foice.rotation.set(-.77*abre+.53*corta-.31*cede,-s*.14*corta,s*(-.21*abre+.28*tomba));
      for(const {i,perna,joelho,tarso} of pernas){
        const fase=f+(i===(s===1?1:0)?0:Math.PI),swing=anda?Math.cos(fase):0,elev=anda?Math.max(0,Math.sin(fase)):0;
        perna.rotation.set(.19*swing+.25*elev+(i===0?.18:-.21)*peso-(i===0?.46:.19)*tomba,
          s*(.16*swing+1.04*recolhe),s*(.20*elev-.02*cede)+.07*oscila);
        joelho.rotation.set(-.16*swing-.32*elev+(i===0?1.25:1.04)*recolhe,0,s*(.16*cede-.17*tomba));
        tarso.rotation.x=.22*elev-.08*swing-.50*recolhe+.12*oscila;
      }
    }
    if(mov){
      obj.updateWorldMatrix(true,false);
      caixa.setFromObject(corpo,true);
      const matriz=obj.matrixWorld.elements;
      if(matriz[5]>0)corpo.position.y+=Math.max(anda?-.03:0,(matriz[13]-caixa.min.y)/matriz[5]);
    }
  };
}
