import { Box3,IcosahedronGeometry,MathUtils,Mesh,MeshBasicMaterial,MeshStandardMaterial,Vector3,type Group } from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

const s=MathUtils.smoothstep,TAU=Math.PI*2;
export const TEMPOS_PAVIO={Caminhada:1.29,Ataque:1.36,Morte:1.9} as const;

export function controlarPavio(g:Group){
  const p=(n:string)=>g.getObjectByName("pavio:"+n);
  const corpo=p("corpo"),cera=p("cera"),mascara=p("mascara"),fogo=p("fogo"),junco=p("chama"),cerne=p("cerne");
  const pes=[-1,1].map(l=>({l,perna:p("perna:"+l)!,pe:p("pe:"+l)!}));
  if(!corpo||!cera||!mascara||!fogo||!(junco instanceof Mesh)||!cerne||pes.some(x=>!x.perna||!x.pe))return undefined;
  const attr=junco.geometry.getAttribute("position"),xyz=Float32Array.from(attr.array);
  const luzes=new Set<MeshStandardMaterial>();
  mascara.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissive.getHex())luzes.add(o.material);});
  const brilho=[...luzes].map(m=>({m,valor:m.emissiveIntensity}));
  g.updateWorldMatrix(true,true);
  const caixa=new Box3(),v=new Vector3(),pos=corpo.position.clone();
  const chao=caixa.setFromObject(corpo,true).min.y-g.getWorldPosition(v).y;
  const calcanhar=pes.map(({perna,pe})=>[perna.position.y,caixa.setFromObject(pe,true).min.y-g.getWorldPosition(v).y]);
  const geom=new IcosahedronGeometry(1,0),ini=new Vector3(),dir=new Vector3();
  const fagulhas=Array.from({length:8},(_,i)=>{
    const o=new Mesh(geom,new MeshBasicMaterial({color:i%2?"#da9bff":"#ffe0ff",transparent:true,depthWrite:false}));
    o.name="pavio:fagulha:"+i;o.position.copy(pos);o.scale.setScalar(0);o.visible=false;g.add(o);return o;
  });
  return(mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo),a=TAU*t/TEMPOS_PAVIO.Caminhada;
    const andar=mov==="Caminhada",ataque=mov==="Ataque",morte=mov==="Morte";
    const preparar=ataque?s(t,.02,.44)*(1-s(t,.46,.60)):0;
    const estalo=ataque?s(t,.43,.60)*(1-s(t,.63,.97)):0;
    const queda=morte?s(t,.18,1.15):0,apagar=morte?s(t,.22,.84):0;
    const mexer=mov?1:0;
    corpo.position.set(pos.x+(andar?.046*Math.sin(a):.24*queda),
      pos.y+(andar?.025*Math.cos(2*a):-.053*preparar+.07*estalo-.20*queda),
      pos.z-.091*preparar+.267*estalo+.1*queda);
    corpo.rotation.set((andar?.052*Math.cos(a):0)-.26*preparar+.38*estalo+.29*queda,
      andar?.11*Math.sin(a):-.09*queda,(andar?-.14*Math.sin(a):0)+1.34*queda);
    cera.scale.set(1+.14*preparar-.069*estalo+.13*queda,1-.21*preparar+.15*estalo-.11*queda,1+.087*preparar+.10*queda);
    mascara.rotation.x=-.12*preparar-.13*estalo+.17*queda;
    const intensidade=(1-.999*apagar)*(1-.34*preparar+.73*estalo);
    fogo.scale.set(.94+.10*intensidade,Math.max(.001,intensidade),.94+.10*intensidade);
    fogo.visible=apagar<.999;
    fogo.rotation.x=.28*preparar+.56*estalo-.31*queda;
    for(const {m,valor} of brilho)m.emissiveIntensity=valor*(1-apagar);
    cerne.scale.set(.044,.088*(1+.19*estalo),.045);
    for(let i=0;i<attr.count;i++){
      const k=3*i,x=xyz[k],y=xyz[k+1],z=xyz[k+2];
      const h=Math.max(0,(y-.68)/.39),w=h*h*mexer;
      attr.setXYZ(i,x+w*(.057*Math.sin(t*16.3-h*3)+.023*Math.sin(t*29+h)),
        y+w*.027*Math.cos(t*18-h*4),z+w*(.05*Math.cos(t*14-h*4)+.19*estalo));
    }
    attr.needsUpdate=true;junco.geometry.computeVertexNormals();
    pes.forEach(({l,perna,pe},i)=>{
      const fase=a+(l<0?0:Math.PI),passo=andar?Math.max(0,Math.sin(fase)):0;
      perna.position.y=calcanhar[i][0];
      perna.rotation.set((andar?.58*Math.cos(fase):0)+.31*preparar-.44*estalo+(l>0?-.65:.81)*queda,0,l*(.23*passo+.47*queda));
      pe.rotation.x=-.54*perna.rotation.x+.35*passo;
      if(mov&&!morte){
        pe.updateWorldMatrix(true,true);
        const delta=g.getWorldPosition(v).y+calcanhar[i][1]+.083*passo**1.55-caixa.setFromObject(pe,true).min.y;
        perna.position.y+=delta/(Math.cos(corpo.rotation.x)*Math.cos(corpo.rotation.z));
      }
    });
    if(morte){
      corpo.updateWorldMatrix(true,true);
      const delta=g.getWorldPosition(v).y+chao-caixa.setFromObject(corpo,true).min.y;
      corpo.position.y+=Math.max(0,delta)+Math.min(0,delta)*s(t,.77,1.59);
    }
    if(ataque||morte){
      fogo.getWorldPosition(ini);g.worldToLocal(ini);
      dir.set(0,ataque?.07:.68,ataque?.70:.10);
    }
    fagulhas.forEach((o,i)=>{
      const comeco=(ataque?.50:.42)+i*.024,vida=.49+i*.013,f=(t-comeco)/vida;
      o.visible=(ataque||morte)&&f>0&&f<1;
      if(!o.visible){o.scale.setScalar(0);return;}
      const k=i*2.39;
      o.position.copy(ini).addScaledVector(dir,.36+f);
      o.position.x+=Math.sin(k)*.14*f;o.position.z+=Math.cos(k)*.11*f;
      o.position.y+=ataque?-.12*f*f:.04*Math.sin(k)*f;
      o.rotation.set(k+4*f,f*6,k);
      const r=(.022+.018*(i%3)/2)*(1-s(f,.54,1));
      o.scale.set(r,r*(ataque?1.4:2.2),r);o.material.opacity=.82*s(f,0,.12)*(1-s(f,.58,1));
    });
  };
}
