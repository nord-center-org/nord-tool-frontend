import { Box3,MathUtils,Mesh,MeshBasicMaterial,TorusGeometry,Vector3,type Group } from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

export const TEMPOS_SINO={Caminhada:1.82,Ataque:2.05,Morte:1.88} as const;
const TAU=2*Math.PI, BATIDAS=[.59,.76,.94], s=MathUtils.smoothstep;

export function controlarSino(g:Group){
  const achar=(n:string)=>g.getObjectByName("sino-orvalho:"+n);
  const corpo=achar("corpo"),aro=achar("aro"),nucleo=achar("nucleo");
  const sinos=[0,1,2].map(i=>achar("sino:"+i));
  if(!corpo||!aro||!(nucleo instanceof Mesh)||!nucleo.material.isMeshStandardMaterial||sinos.some(o=>!o))return undefined;
  const mat=nucleo.material,cor=mat.color.clone(),emissivo=mat.emissive.clone();
  const pos=corpo.position.clone(),world=new Vector3(),caixa=new Box3();
  const ondas=BATIDAS.map((_,i)=>{
    const o=new Mesh(new TorusGeometry(1,.015-i*.002,7,64),
      new MeshBasicMaterial({color:["#ffb55f","#ffd388","#fff1bb"][i],transparent:true,depthWrite:false}));
    o.name="sino-orvalho:onda:"+i;o.rotation.x=-Math.PI/2;o.position.y=.93;
    o.scale.setScalar(0);o.visible=false;g.add(o);
    return o;
  });
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo),fase=TAU*t/TEMPOS_SINO.Caminhada;
    const voo=mov==="Caminhada",ataque=mov==="Ataque",morte=mov==="Morte";
    const carga=ataque?s(t,0,.54)*(1-s(t,.91,1.38)):0;
    const falha=morte?s(t,.09,.54):0,queda=morte?s(t,.31,1.28):0;
    const tombar=morte?s(t,1.12,1.63):0;
    const impacto=morte?(s(t,1.18,1.33)-s(t,1.33,1.55)):0;
    const vibracao=ataque?BATIDAS.reduce((v,k)=>v+(t<k?0:Math.sin((t-k)*29)*Math.exp(-(t-k)*10)),0)*(1-s(t,1.48,2.05)):0;
    corpo.position.set(pos.x+(voo?.09*Math.sin(fase):-.16*queda),
      pos.y+(voo?.081*Math.cos(fase):.12*carga+.055*falha-.96*queda+.065*impacto),
      pos.z+(voo?.04*Math.sin(2*fase):.11*queda));
    corpo.rotation.set(voo?.08*Math.sin(fase):.33*queda+.85*tombar,voo?.17*Math.cos(fase):.16*queda,
      voo?-.12*Math.sin(fase):-.066*vibracao+.99*queda-.21*tombar-.086*impacto);
    aro.rotation.set(.16*carga+.05*vibracao,voo?.14*Math.sin(fase):-.22*carga,.27*falha+.11*vibracao);
    nucleo.scale.set(.153*(1+.17*carga),.226*(1+.18*carga),.153*(1+.17*carga));
    mat.color.copy(cor).multiplyScalar(1-.86*falha);
    mat.emissive.copy(emissivo).multiplyScalar((1-.99*falha)*(1+2.2*carga+.46*Math.abs(vibracao)));
    sinos.forEach((o,i)=>{
      if(!o)return;
      const q=TAU*i/3+.12,dt=t-BATIDAS[i];
      // Cada sino arma, bate e perde energia em um instante diferente.
      const toque=ataque?(-.45*s(dt,-.34,0)*(1-s(dt,0,.11))+
        (dt<0?0:.71*Math.sin(dt*20)*Math.exp(-dt*6)))*(1-s(t,1.48,2.05)):0;
      const balanco=voo?.19*Math.sin(fase-q-.48)+.05*Math.sin(2*fase+q):0;
      const cair=queda*(i===0?.28:i===1?-.38:.18)+impacto*Math.sin(q+.9)*.23;
      o.rotation.set(Math.sin(q)*(balanco+toque+cair),.09*carga*Math.sin(q),-Math.cos(q)*(balanco+toque+cair));
      const badalo=o.getObjectByName("sino-orvalho:badalo:"+i);
      if(badalo)badalo.rotation.x=voo?.15*Math.sin(fase-q-.94):dt>=0&&ataque?.47*Math.sin(dt*23-.3)*Math.exp(-dt*5)*(1-s(t,1.48,2.05)):.18*queda;
    });
    ondas.forEach((o,i)=>{
      const dt=t-BATIDAS[i],f=s(dt,0,.70);
      o.visible=ataque&&dt>=0&&dt<.70;
      o.position.y=o.visible?.85-.64*f:.93;
      o.scale.setScalar(o.visible?.57+.92*f:0);
      o.material.opacity=o.visible?(.55-i*.095)*s(dt,0,.06)*(1-f):0;
    });
    if(morte){
      corpo.updateWorldMatrix(true,true);
      const piso=g.getWorldPosition(world).y,min=caixa.setFromObject(corpo,true).min.y;
      if(min<piso)corpo.position.y+=piso-min;
      else corpo.position.y-=(min-piso)*s(t,1.39,1.77);
    }
  };
}
