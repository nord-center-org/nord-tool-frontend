import {Box3,MathUtils,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_SIRI={Caminhada:.86,Ataque:1.14,Morte:1.48} as const;
export function controlarSiri(g:Group){
  const p=(n:string)=>g.getObjectByName("costa:siri:"+n)!;
  const corpo=p("corpo"),lados=[-1,1].map(s=>({s,braco:p("braco:"+s),olho:p("olho:"+s),pin:[-1,1].map(j=>p("pinca:"+s+":"+j)),pernas:[0,1,2].map(j=>p("perna:"+s+":"+j))}));
  if(!corpo||lados.some(l=>!l.braco||!l.olho||!l.pin.every(Boolean)||!l.pernas.every(Boolean)))return;
  const box=new Box3(),origem=corpo.position.clone(),piso=box.setFromObject(g,true).min.y;
  const alturas=lados.map(l=>l.pernas.map(o=>[o.position.y,box.setFromObject(o,true).min.y]));
  return (mov:MovimentoMob|undefined,t=0)=>{
    const marcha=mov==="Caminhada",morte=mov==="Morte",ataque=mov==="Ataque",f=t*2*Math.PI/TEMPOS_SIRI.Caminhada;
    const a=ataque?MathUtils.smoothstep(t,0,.36)*(1-MathUtils.smoothstep(t,.73,1.14)):0;
    const fechar=ataque?MathUtils.smoothstep(t,.40,.55)*(1-MathUtils.smoothstep(t,.78,1.04)):0;
    const cair=morte?MathUtils.smoothstep(t,.11,1.12):0;
    corpo.position.copy(origem);corpo.position.x+=marcha?.045*Math.sin(f):0;corpo.position.z+=.11*fechar;
    corpo.rotation.set(-.08*a,0,morte?3.02*cair:marcha?.035*Math.sin(f):0);
    for(const [i,l] of lados.entries()){
      l.braco.rotation.set(-.56*a+.22*fechar,l.s*(-.18*a+.32*fechar),l.s*.24*cair);
      l.olho.rotation.set(.25*cair-.18*a,0,l.s*.16*cair);
      l.pin.forEach((o,j)=>{o.rotation.y=(j===0?-1:1)*(.40*a-.54*fechar);});
      l.pernas.forEach((o,j)=>{
        const fase=f+(i+j)*Math.PI+j*.18,lift=marcha?.083*Math.max(0,Math.sin(fase))**2:0;
        o.position.y=alturas[i][j][0];o.rotation.set(0,marcha?l.s*.16*Math.cos(fase):l.s*.6*cair,l.s*(lift-.95*cair));
        if(mov&&!morte)o.position.y+=alturas[i][j][1]+lift-box.setFromObject(o,true).min.y;
      });
    }
    if(morte)corpo.position.y+=piso-box.setFromObject(g,true).min.y;
  };
}
