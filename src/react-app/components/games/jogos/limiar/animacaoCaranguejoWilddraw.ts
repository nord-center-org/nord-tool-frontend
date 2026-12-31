import { Box3,type Group,MathUtils } from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

export const TEMPOS_CARANGUEJO={Caminhada:1.10,Ataque:1.28,Morte:1.43} as const;
type Quadro=[t:number,x:number,y:number,z:number,rolagem:number,guinada:number,braco:number,garra:number,guarda:number,encolhe:number];
const neutro:Quadro=[0,0,0,0,0,0,0,0,0,0];
const esmagar:Quadro[]=[
  neutro,[.21,-.064,.018,-.055,-.065,.16,-.28,.22,.15,0],
  [.49,-.095,.06,-.095,-.13,.28,-.56,.52,.30,.09],
  [.66,.123,.032,.18,.13,-.22,.39,.09,.12,.04],
  [.74,.139,.021,.21,.16,-.26,.44,-.18,.10,.02],
  [.89,.076,.01,.14,.08,-.14,.23,-.16,.063,0],
  [1.28,0,0,0,0,0,0,0,0,0],
];
const tombe:Quadro[]=[
  neutro,[.18,.04,.03,-.028,.12,-.14,.16,.25,.21,.12],
  [.42,.055,0,-.05,.46,-.25,.31,-.15,.42,.35],
  [.70,.17,0,-.091,1.44,-.47,.44,-.19,.58,.92],
  [.97,.195,0,-.10,1.99,-.52,.51,-.21,.67,1],
  [1.43,.199,0,-.102,2.05,-.53,.50,-.21,.63,1],
];
function ler(t:number,quadros:Quadro[]):Quadro{
  const fim=quadros.findIndex(q=>q[0]>t);
  if(fim<=0)return quadros.at(-1)!;
  const a=quadros[fim-1],b=quadros[fim],f=MathUtils.smoothstep(t,a[0],b[0]);
  return a.map((v,i)=>MathUtils.lerp(v,b[i],f)) as Quadro;
}
export function controlarCaranguejo(g:Group){
  const p=(n:string)=>g.getObjectByName("caranguejo-tanque:"+n);
  const casco=p("casco"),dir=p("braco:1"),esq=p("braco:-1");
  const lados=[-1,1].map(s=>({s,olho:p("olho:"+s)!,pin:[-1,1].map(k=>p("pinca:"+s+":"+k)!),pernas:[0,1,2].map(i=>p("perna:"+s+":"+i)!)}));
  if(!casco||!dir||!esq||lados.some(l=>!l.olho||!l.pin.every(Boolean)||!l.pernas.every(Boolean)))return undefined;
  const caixa=new Box3(),piso=caixa.setFromObject(g,true).min.y;
  const origem=casco.position.clone();
  const alturas=lados.map(l=>l.pernas.map(o=>[o.position.y,caixa.setFromObject(o,true).min.y]));
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo),c=t*Math.PI*2/TEMPOS_CARANGUEJO.Caminhada;
    const marcha=mov==="Caminhada",morte=mov==="Morte";
    const q=marcha?[0,.058*Math.sin(c),.016+.014*Math.sin(c)**2,0,.046*Math.sin(c),.034*Math.cos(c),.048*Math.sin(c),.03,.07,0]:
      morte?ler(t,tombe):mov==="Ataque"?ler(t,esmagar):neutro;
    const [,x,y,z,roll,yaw,braco,garra,guarda,recolher]=q;
    casco.position.set(origem.x+x,origem.y+y,origem.z+z);casco.rotation.set(-.16*braco,yaw,roll);
    dir.rotation.set(-.72*braco,-braco,.26*braco);
    esq.rotation.set(-.70*guarda,.88*guarda,-.41*guarda);
    for(const [j,l] of lados.entries()){
      l.olho.rotation.x=-.44*recolher+.16*braco;l.olho.rotation.z=l.s*.2*recolher;
      l.pin.forEach((o,i)=>{o.rotation.y=(i===0?-1:1)*(l.s===1?garra:garra*.44);});
      l.pernas.forEach((o,i)=>{
        const f=c+(i+j)*Math.PI+i*.24;
        const lift=marcha?.106*Math.max(0,Math.sin(f))**2:0;
        o.position.y=alturas[j][i][0];
        o.rotation.set(-.4*recolher,marcha?l.s*.18*Math.cos(f):l.s*.74*recolher,l.s*(1.26*recolher+lift));
        if(mov&&!morte){
          o.updateWorldMatrix(true,true);
          o.position.y+=alturas[j][i][1]+lift-caixa.setFromObject(o,true).min.y;
        }
      });
    }
    if(morte)casco.position.y+=piso-caixa.setFromObject(g,true).min.y;
  };
}
