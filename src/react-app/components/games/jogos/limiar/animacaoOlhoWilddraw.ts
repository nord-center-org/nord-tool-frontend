import { Box3,Group,MathUtils,Mesh,MeshBasicMaterial,TorusGeometry,Vector3 } from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

export const TEMPOS_OLHO={Caminhada:1.72,Ataque:1.34,Morte:1.72} as const;
const LUZ=new MeshBasicMaterial({color:"#a7edf5",transparent:true,depthWrite:false,opacity:0});
export function controlarOlho(g:Group){
  const p=(n:string)=>g.getObjectByName("olho-bruma:"+n);
  const corpo=p("corpo"),lente=p("lente"),pupila=p("pupila"),raios=[0,1,2].map(i=>p("raio:"+i)!);
  if(!corpo||!lente||!pupila||!raios.every(Boolean))return undefined;
  const pulso=new Group();pulso.name="olho-bruma:pulso";
  const tamanho=[.11,.067,.035];
  const aneis=tamanho.map((r,i)=>{
    const m=new Mesh(new TorusGeometry(r,r*.11,5,24),LUZ.clone());
    m.position.z=-i*.065;pulso.add(m);return m;
  });
  pulso.visible=false;pulso.scale.setScalar(0);pulso.position.copy(corpo.position);g.add(pulso);
  const caixa=new Box3(),base=corpo.position.clone(),pup=pupila.position.clone(),v=new Vector3();
  const juntas=raios.map(r=>r.position.clone());
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo),a=t*2*Math.PI/TEMPOS_OLHO.Caminhada;
    const voo=mov==="Caminhada",ataque=mov==="Ataque",morte=mov==="Morte";
    const curva=(i:number,f:number)=>MathUtils.smoothstep(t,i,f);
    const carga=ataque?curva(.08,.65)*(1-curva(.65,.77)):0;
    const recuo=ataque?curva(.65,.74)*(1-curva(.77,1.3)):0;
    const deriva=morte?curva(.12,.68):0,colapso=morte?curva(.38,1.29):0,choque=morte?curva(1.13,1.37)*(1-curva(1.38,1.72)):0;
    corpo.position.set(base.x+(voo?.12*Math.sin(a):.22*deriva),base.y+(voo?.07*Math.sin(a*2+.31):.10*carga-.048*recuo-.60*colapso),base.z+(voo?.027*Math.cos(a):.09*carga-.17*recuo-.14*deriva));
    corpo.rotation.set(voo?.10*Math.cos(a):.22*recuo+.89*colapso,voo?.11*Math.cos(a):-.37*deriva,voo?-.18*Math.sin(a):.41*deriva+.97*colapso-.12*choque);
    lente.scale.set(1+.19*carga-.24*colapso,1+.19*carga-.24*colapso,1+.27*carga);
    pupila.position.copy(pup);pupila.position.x+=voo?.034*Math.cos(a):-.025*deriva;pupila.position.z+=.014*carga;
    pupila.scale.set(1-.57*carga,1+.21*carga-.33*colapso,1);
    raios.forEach((r,i)=>{
      const ang=.52+i*2*Math.PI/3,u=Math.cos(ang),w=Math.sin(ang);
      const fluxo=voo?.10*Math.sin(a-i*.9):0;
      const flex=fluxo+.63*carga-.45*recuo+(.62+i*.19)*colapso;
      r.position.copy(juntas[i]);r.position.x+=u*(.080*recuo-.052*carga-.045*colapso);r.position.y+=w*(.080*recuo-.052*carga-.045*colapso);
      r.rotation.set(-w*flex,u*flex,.11*deriva*(i-1));
    });
    pulso.visible=ataque&&t>=.67&&t<1.04;
    pulso.position.set(0,base.y,0);pulso.scale.setScalar(0);
    if(pulso.visible){
      const progress=(t-.67)/.37,frente=corpo.localToWorld(v.set(0,0,.34+.88*progress));
      pulso.position.copy(g.worldToLocal(frente));pulso.rotation.copy(corpo.rotation);pulso.scale.setScalar(.85+progress*1.32);
      aneis.forEach((m,i)=>{m.material.opacity=(1-progress)**1.35*(.82-i*.15);});
    }
    if(morte){
      g.updateWorldMatrix(true,true);
      // Deixa a primeira garra tocar a base antes de assentar o corpo.
      const piso=g.localToWorld(v.set(0,0,0)).y;
      const minimo=caixa.setFromObject(corpo,true).min.y;
      corpo.position.y+=Math.max(0,piso-minimo)+Math.max(0,minimo-piso)*(-curva(.81,1.26))+.024*choque;
    }
  };
}
