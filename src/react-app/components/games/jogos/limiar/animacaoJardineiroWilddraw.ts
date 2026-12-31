import { Box3,type Group,MathUtils,Mesh,MeshStandardMaterial } from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

export const TEMPOS_JARDINEIRO={Caminhada:1.16,Ataque:1.65,Morte:1.86} as const;
// segundos, recuo, compressão, inclinação do chassi, caldeira guinada/inclinação,
// braço da pá, punho da pá, braço do ancinho, cabeça, pressão, joelhos
type Quadro=[number,number,number,number,number,number,number,number,number,number,number,number];
const base:Quadro=[0,0,0,0,0,0,0,0,0,0,1,0];
const golpe:Quadro[]=[
  base,[.28,-.058,-.025,-.05,-.31,-.10,-.63,.19,.26,.13,1.24,.12],
  [.58,-.10,-.03,-.07,-.49,-.18,-1.48,-.14,.42,.17,1.84,.17],
  [.79,.135,-.085,.14,.23,.37,.21,.35,-.31,-.22,1.55,.35],
  [.88,.18,-.079,.15,.26,.40,.29,.39,-.33,-.24,1.23,.38],
  [1.16,.074,-.025,.10,.14,.11,.10,.16,-.15,-.10,1.12,.13],
  [1.65,0,0,0,0,0,0,0,0,0,1,0],
];
const falha:Quadro[]=[
  base,[.19,-.031,.034,-.18,.18,-.12,-.27,-.22,.30,-.17,1.71,.08],
  [.41,-.062,-.032,.02,-.19,.09,-.13,.15,-.37,.29,.48,.31],
  [.71,.038,-.16,.30,-.14,.19,.17,.30,.13,.34,.9,.94],
  [1.03,.18,-.31,.99,.13,.36,-.17,.16,.47,.31,.24,1.13],
  [1.34,.23,-.37,1.19,.13,.33,-.32,.07,.49,.34,.10,1.22],
  [1.86,.23,-.37,1.17,.13,.31,-.34,.06,.52,.36,0,1.24],
];
function provar(t:number,q:Quadro[]):Quadro{
  const i=q.findIndex(a=>t<a[0]);
  if(i<=0)return q.at(-1)!;
  const a=q[i-1],b=q[i],f=MathUtils.smoothstep(t,a[0],b[0]);
  return a.map((v,k)=>MathUtils.lerp(v,b[k],f)) as Quadro;
}
export function controlarJardineiro(g:Group){
  const p=(n:string)=>g.getObjectByName("jardineiro-estufa:"+n);
  const chassi=p("chassi"),caldeira=p("caldeira"),cabeca=p("cabeca"),respiro=p("respiro"),lente=p("lente");
  const direita=p("ombro:1"),punho=p("punho:1"),esquerda=p("ombro:-1"),ancinho=p("punho:-1");
  const pernas=[-1,1].map(s=>({s,quadril:p("quadril:"+s)!,joelho:p("joelho:"+s)!,bota:p("bota:"+s)!}));
  if(!chassi||!caldeira||!cabeca||!respiro||!lente||!direita||!esquerda||!punho||!ancinho||pernas.some(p=>!p.quadril||!p.joelho||!p.bota))return undefined;
  const lampada=lente.children[0]?.children[0];
  if(!(lampada instanceof Mesh)||!(lampada.material instanceof MeshStandardMaterial))return undefined;
  const caixa=new Box3(),piso=caixa.setFromObject(g,true).min.y,pos=chassi.position.clone(),emissao=lampada.material.emissiveIntensity;
  const apoios=pernas.map(({quadril,bota})=>[quadril.position.y,caixa.setFromObject(bota,true).min.y]);
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo),a=t*Math.PI*2/TEMPOS_JARDINEIRO.Caminhada;
    const marchar=mov==="Caminhada",morrer=mov==="Morte";
    const q=marchar?[0,0,.01-.013*Math.cos(2*a),.03,.063*Math.sin(a),.05, .20*Math.cos(a),-.07*Math.sin(a),-.13*Math.cos(a),-.03*Math.cos(2*a),1+.12*Math.cos(2*a),0]:
      morrer?provar(t,falha):mov==="Ataque"?provar(t,golpe):base;
    const [,z,y,x,giro,c,braco,mao,guarda,cab,pressao,flex]=q;
    chassi.position.set(pos.x+(marchar?.037*Math.sin(a):0),pos.y+y,pos.z+z);
    chassi.rotation.set(x,0,morrer?-.13*flex:(marchar?.055*Math.sin(a):0));
    caldeira.rotation.set(c,giro,0);cabeca.rotation.set(cab,-.35*giro,0);
    respiro.rotation.x=.14*(pressao-1);lampada.material.emissiveIntensity=pressao*emissao;
    direita.rotation.set(braco,-.23*giro,-.32*Math.abs(giro));punho.rotation.x=mao;
    esquerda.rotation.set(guarda,-.24*giro,.2*giro);ancinho.rotation.x=-guarda*.4;
    pernas.forEach(({quadril,joelho,bota,s},i)=>{
      const f=a+i*Math.PI,levantar=marchar?Math.max(0,Math.sin(f))**2:0;
      quadril.position.y=apoios[i][0];
      quadril.rotation.set(marchar?.40*Math.cos(f):-.55*flex+s*.12*giro,0,morrer?s*.09*flex:0);
      joelho.rotation.x=marchar?.51*levantar:flex*.99;
      bota.rotation.x=marchar?-.70*quadril.rotation.x-.33*joelho.rotation.x:-.36*flex;
      if(mov&&!morrer){
        bota.updateWorldMatrix(true,true);
        const delta=apoios[i][1]+.082*levantar-caixa.setFromObject(bota,true).min.y;
        quadril.position.y+=delta/(Math.cos(x)*Math.cos(chassi.rotation.z));
      }
    });
    if(morrer){g.updateWorldMatrix(true,true);chassi.position.y+=piso-caixa.setFromObject(g,true).min.y;}
  };
}
