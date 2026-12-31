import { Box3, Euler, MathUtils, Mesh, Quaternion, Vector3, type Group } from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

const TAU=2*Math.PI,s=MathUtils.smoothstep;
export const TEMPOS_ASTRONOMO={Caminhada:2.8,Ataque:2.65,Morte:2.88} as const;

export function controlarAstronomo(g:Group){
  const achar=(nome:string)=>g.getObjectByName("astronomo:"+nome);
  const corpo=achar("corpo"),halo=achar("halo");
  const aneis=[0,1,2].map(i=>achar("anel:"+i)!);
  const luas=[0,1,2].map(i=>achar("lua:"+i));
  const suportes=[-1,1].map(l=>achar("suporte:"+l)!);
  if(!corpo||!(halo instanceof Mesh)||aneis.some(a=>!a)||!luas.every(o=>o instanceof Mesh)||suportes.some(o=>!o))return undefined;
  const inicial=corpo.position.clone(),inclinacoes=aneis.map(a=>a.quaternion.clone());
  const luasBase=luas.map(o=>o.position.clone()),haloBase=halo.quaternion.clone();
  const escalas=luas.map(o=>o.scale.clone());
  const giro=new Quaternion(),frente=new Quaternion(),euler=new Euler(),caixa=new Box3(),piso=new Vector3(),p=new Vector3();
  const normal=new Vector3(),alto=new Vector3(0,1,0),origemLua=new Vector3();
  const brilho=luas.map(o=>o.material.emissiveIntensity as number),brilhoHalo=halo.material.emissiveIntensity as number;
  return(mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo),voo=mov==="Caminhada",ataque=mov==="Ataque",morte=mov==="Morte";
    const curva=voo?TAU*t/TEMPOS_ASTRONOMO.Caminhada:0;
    const alinhar=ataque?s(t,.08,.94)*(1-s(t,1.74,2.65)):0;
    const onda=ataque?s(t,1.04,1.23)*(1-s(t,1.29,1.78)):0;
    const recuar=ataque?s(t,1.17,1.36)*(1-s(t,1.48,2.05)):0;
    const falhar=morte?s(t,.04,.49)*(1-s(t,.58,1.24)):0;
    const cair=morte?s(t,.43,1.87):0;
    const repousar=morte?s(t,1.35,2.60):0;
    corpo.position.set(inicial.x+(voo?.070*Math.sin(curva):0)+.21*cair,
      inicial.y+(voo?.08*Math.sin(curva-.3):0)+.09*alinhar-.06*recuar-.91*cair,
      inicial.z+.06*alinhar-.19*recuar-.13*cair);
    corpo.rotation.set(.08*Math.sin(curva)-.15*alinhar+.19*recuar+.57*cair,
      .13*Math.sin(curva)+.24*falhar-.19*repousar,.10*Math.sin(curva)+.39*falhar-.84*cair);
    for(const [i,a] of aneis.entries()){
      const oscilacao=voo?Math.sin(curva-i*.84):0;
      giro.setFromEuler(euler.set(.34*oscilacao+.33*(i-1)*falhar,.38*(voo?Math.sin(curva+i*.71):0)+.26*(2-i)*falhar,
        -.50*i*cair));
      frente.setFromEuler(euler.set(.032*(i-1),.052*(i-1),.14*i));
      a.quaternion.copy(inclinacoes[i]).premultiply(giro).slerp(frente,alinhar);
      frente.setFromEuler(euler.set(Math.PI/2-(i-1)*.24,.11*i,.20*i));
      a.quaternion.slerp(frente,repousar*.83);
      a.scale.setScalar(1+(.23-i*.048)*onda);
    }
    halo.quaternion.copy(haloBase);
    halo.rotateY(-.18*alinhar+.22*falhar+.39*repousar);
    halo.scale.setScalar(1+.47*onda);
    halo.material.emissiveIntensity=brilhoHalo*(1+.85*alinhar+1.65*onda)*(1-(morte?s(t,.86,2.25):0));
    for(const [i,o] of suportes.entries()){
      const lado=i===0?-1:1;
      o.rotation.set(-.23*Math.sin(curva-i*.63)-.40*alinhar+.45*cair,0,lado*(.41*alinhar-.61*repousar));
    }
    if(morte){
      corpo.updateWorldMatrix(true,true);
      g.getWorldPosition(piso);
      caixa.makeEmpty().expandByObject(halo,true);
      for(const o of corpo.children)if(!luas.includes(o as Mesh))caixa.expandByObject(o,true);
      const falta=piso.y+.024-caixa.min.y;
      corpo.position.y+=Math.max(0,falta)+Math.min(0,falta)*repousar;
      corpo.updateWorldMatrix(true,true);
    }
    for(const [i,lua] of luas.entries()){
      const fase=TAU*i/3+.47,perder=morte?s(t,.32+i*.24,1.48+i*.24):0;
      normal.set(.22*(i-1),1,.44-i*.27).normalize();
      p.copy(luasBase[i]);
      if(voo)p.applyAxisAngle(normal,curva*(i===1?-1:1)).applyAxisAngle(alto,.26*Math.sin(curva-i));
      if(ataque)p.lerp(origemLua.set(Math.cos(fase)*(.43+.16*onda),Math.sin(fase)*(.43+.16*onda),.22+.17*onda),alinhar);
      if(morte){
        const ang=fase+(i===1?-1:1)*falhar*.65;
        p.applyAxisAngle(normal,ang*falhar);
        origemLua.set(piso.x+.21+Math.cos(fase)*.64,piso.y+.103,piso.z-.13+Math.sin(fase)*.65);
        p.lerp(corpo.worldToLocal(origemLua),perder);
      }
      lua.position.copy(p);
      lua.rotation.set(.31*Math.sin(curva+i)+.44*perder,(voo?curva:0)+.6*alinhar,.28*alinhar+.28*perder);
      lua.scale.copy(escalas[i]).multiplyScalar(1+.15*onda);
      if(morte){
        lua.updateWorldMatrix(true,true);
        const falta=piso.y+.024-caixa.setFromObject(lua,true).min.y;
        const corrigir=Math.max(0,falta)+Math.min(0,falta)*s(t,1.49+i*.24,2.35+i*.24);
        lua.position.copy(corpo.worldToLocal(lua.getWorldPosition(origemLua).setY(origemLua.y+corrigir)));
      }
      lua.material.emissiveIntensity=brilho[i]*(1+.75*alinhar+1.64*onda)*(1-(morte?s(t,.39+i*.24,1.29+i*.24):0));
    }
  };
}
