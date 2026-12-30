import { Box3,MathUtils,Mesh,MeshStandardMaterial,Vector3,type Group } from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

const s=MathUtils.smoothstep,TAU=2*Math.PI;
export const TEMPOS_URNA={Caminhada:1.76,Ataque:2.16,Morte:2.58} as const;

export function controlarUrna(g:Group){
  const achar=(n:string)=>g.getObjectByName("urna:"+n),corpo=achar("corpo"),casco=achar("casco"),luz=achar("luz");
  if(!corpo||!casco)return undefined;
  const bracos=Array.from({length:6},(_,i)=>{
    const malha=achar("braco:"+i),a=i*TAU/6;
    if(!(malha instanceof Mesh))return;
    const pos=malha.geometry.getAttribute("position"),orig=Float32Array.from(pos.array);
    const placas=Array.from({length:4},(_,j)=>{const objeto=achar("placa:"+i+":"+j);return objeto&&{objeto,pos:objeto.position.clone()};});
    return {i,c:Math.cos(a),v:Math.sin(a),malha,pos,orig,placas};
  });
  const base=corpo.position.clone(),b=new Box3(),w=new Vector3();
  g.updateWorldMatrix(true,true);
  const chao=b.setFromObject(g,true).min.y-g.getWorldPosition(w).y;
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo),a=t*TAU/TEMPOS_URNA.Caminhada;
    const andar=mov==="Caminhada",atacar=mov==="Ataque",morrer=mov==="Morte";
    const recolher=atacar?s(t,.08,.53)*(1-s(t,.59,.89)):0;
    const espalhar=atacar?s(t,.63,.94)*(1-s(t,1.02,1.64)):0;
    const contragolpe=atacar?s(t,.96,1.12)*(1-s(t,1.18,1.53)):0;
    const tombar=morrer?s(t,.67,1.83):0,apagar=morrer?s(t,.59,1.77):0;
    const onda=andar?Math.sin(a):0;
    corpo.position.set(base.x+.039*onda+.12*tombar,base.y+(andar?.017*Math.cos(2*a):0)-.087*recolher+.057*espalhar-.025*contragolpe-.29*tombar,
      base.z-.045*recolher+.085*espalhar-.037*contragolpe+.036*tombar);
    corpo.rotation.set(.047*onda-.094*recolher+.10*contragolpe+.39*tombar,.083*onda-.19*tombar,
      .044*onda-.052*recolher-1.23*tombar);
    if(luz instanceof Mesh&&luz.material instanceof MeshStandardMaterial)
      luz.material.emissiveIntensity=(.32+.78*recolher+.54*espalhar)*(1-apagar);
    if(morrer){
      casco.updateWorldMatrix(true,true);
      const dif=g.getWorldPosition(w).y+chao-b.setFromObject(casco,true).min.y;
      corpo.position.y+=Math.max(0,dif)+Math.min(0,dif)*s(t,1.22,2.18);
    }
    for(const braco of bracos){
      if(!braco)continue;
      const {i,c,v,malha,pos,orig,placas}=braco, fase=a+i*.89;
      const passo=andar?Math.cos(fase):0,levantar=andar?Math.max(0,Math.sin(fase)):0;
      const golpe=atacar?s(t,.63+(i%2)*.11,.80+(i%2)*.11)*(1-s(t,.99+(i%2)*.08,1.14+(i%2)*.13)):0;
      const cair=morrer?s(t,.15+i*.087,1.38+i*.10):0;
      const ang=.24*passo+.36*recolher-.20*golpe+(i%2?-.45:.44)*cair;
      const rad=-.14*recolher+.18*golpe-.22*cair+.061*passo;
      const y=.14*levantar+.31*recolher+.20*golpe-.12*cair;
      const eixoX=(corpo.position.x-base.x)*(1-.48*tombar),eixoY=(corpo.position.y-base.y)*(1-.47*tombar),eixoZ=corpo.position.z-base.z;
      function ponto(x:number,h:number,z:number,u:number,folga:number){
        const alcance=u**1.62,rot=ang*u,cz=Math.cos(rot),sz=Math.sin(rot),raiz=1-u;
        const dy=y*alcance+.031*espalhar*Math.sin(Math.PI*u)+eixoY*raiz;
        return [x*cz-z*sz+c*rad*alcance+eixoX*raiz,Math.max(folga,h+dy),z*cz+x*sz+v*rad*alcance+eixoZ*raiz] as const;
      }
      for(let j=0;j<pos.count;j++){
        const k=j*3,u=Math.floor(j/10)/(pos.count/10-1);
        pos.setXYZ(j,...ponto(orig[k],orig[k+1],orig[k+2],u,Math.min(orig[k+1],chao)));
      }
      pos.needsUpdate=true;malha.geometry.computeVertexNormals();malha.geometry.computeBoundingSphere();
      placas.forEach((p,j)=>{if(p)p.objeto.position.set(...ponto(p.pos.x,p.pos.y,p.pos.z,.33+j*.135,.045));});
    }
  };
}
