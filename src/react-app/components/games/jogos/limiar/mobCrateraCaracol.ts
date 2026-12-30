import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";

export function caracolDaEscoria(root:T.Group){const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="cratera:caracol:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};const c=artic(root,"corpo",[0,.18,.03]),m=bancadaMob(c),h=artic(c,"cabeca",[.026,.22,.42]),hm=bancadaMob(h),shell=artic(c,"concha",[0,.48,-.18]),sm=bancadaMob(shell);
  const base="#59404a", friagem="#2d2636", magma="#cf7556", emissao="#f19059";
  m.ovo(base,[0,.139,.147],[.231,.139,.609],.04).name="cratera:caracol:pe";
  hm.ovo("#775050",[.017,.182,.363],[.179,.124,.335],.21);
  hm.ovo(base,[.026,.275,.561],[.173,.154,.185],-.17);
  hm.galho(friagem,[[-.09,.223,.726,.018],[.016,.209,.751,.022],[.115,.218,.721,.017]],7);
  const p:number[]=[],color:number[]=[],index:number[]=[],n=54,f=22;
  const C=new T.Color("#382d3c"),D=new T.Color("#61434a"), F=new T.Color("#d67b53");
  type V=[number,number,number];
  const curva=(t:number,a:number,extra=0):V=>{
    const q=t*Math.PI*4.8-.42,raio=.074+.340*t*t, casca=.027+.214*t**2.3+extra;
    const cu=Math.cos(a),su=Math.sin(a), chapa=1+.11*Math.sin(t*156+3*a)+.058*Math.sin(7*a+t*7.1);
    const u=raio+cu*casca*chapa;
    return [.116+.12*(1-t)+su*casca*.96,.61+Math.cos(q)*u,-.203+Math.sin(q)*u];
  };
  for(let i=0;i<=n;i++)for(let j=0;j<=f;j++){
    const t=i/n,a=j/f*Math.PI*2, v=curva(t,a);
    const tinto=Math.max(0,Math.sin(a*5+t*87)),trinca=Math.cos(156*t+3*a);
    const c=C.clone().lerp(D,tinto*.62+t*.07).lerp(F,T.MathUtils.smoothstep(-trinca,.91,1)*(.27+.52*t*t));
    p.push(...v);color.push(c.r,c.g,c.b);
    if(i<n&&j<f){const k=i*(f+1)+j;index.push(k,k+f+1,k+1,k+1,k+f+1,k+f+2);}
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(color,3));g.setIndex(index);g.computeVertexNormals();
  const escoria=sm.malha(g,"#fff");escoria.material.vertexColors=true;escoria.material.side=T.DoubleSide;escoria.material.roughness=.82;
  const labio:[number,number,number,number][]=[];
  for(let i=0;i<=16;i++)labio.push([...curva(.995,i*Math.PI/8,.006),.022+.005*Math.sin(i*2)]);
  sm.galho("#705057",labio,8);
  for(const s of [-1,1]){
    const e=bancadaMob(artic(h,"antena:"+s,[s*.071,.332,.638]));e.galho(base,[[s*.071,.332,.638,.043],[s*.155,.429,.663,.027],[s*.202,.543,.712,.017]],9);
    e.ovo(friagem,[s*.201,.554,.717],[.045,.045,.04]);
    e.olho(s*.202,.552,.752,.034,emissao);
    hm.galho(magma,[[s*.134,.296,.639,.024],[s*.206,.327,.71,.020],[s*.249,.284,.777,.01]],7);
    for(let i=0;i<4;i++){
      const z=-.474+i*.18,x=s*(.13+.065*Math.sin(i*.81));
      m.rocha(i%2?base:friagem,[x,.140+i*.01,z],[.115,.052,.112],.12*i).name="cratera:caracol:placa:"+s+":"+i;
    }
  }
  sm.ovo(friagem,[-.070,.311,-.177],[.205,.206,.266],.11);
  sm.galho(magma,[[-.196,.281,-.36,.027],[-.221,.38,-.243,.033],[-.196,.441,-.13,.027],[-.182,.371,.008,.022]],9);
}
