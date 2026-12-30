import * as T from "three";
import { bancadaMob,type BancadaMob } from "./malhasBestiario.ts";

export function cisneDoCamarote(g:T.Group) {
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="espelhos:cisne:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g,"corpo",[0,.63,-.14]),m=bancadaMob(c),h=artic(c,"cabeca",[.015,1.65,.63]),mh=bancadaMob(h),ca=artic(c,"cauda",[0,.67,-.53]);

  const prata="#a6adbf", neve="#d7dbe6", escuro="#584762", joia="#855b99", ouro="#bb9050";
  m.ovo(prata,[0,.63,-.14],[.43,.32,.75],.09);
  m.ovo(escuro,[0,.47,-.17],[.36,.17,.60]);
  m.galho(neve,[[0,.66,.31,.25],[-.05,.95,.44,.17],[-.106,1.24,.40,.102],[-.104,1.48,.35,.091],[-.065,1.68,.47,.095],[.015,1.65,.63,.087]],15).name="espelhos:cisne:pescoco";
  mh.ovo(neve,[.019,1.64,.64],[.123,.102,.175],.012);
  mh.ovo(escuro,[.018,1.607,.752],[.09,.036,.09]);
  const bico=mh.malha(new T.ConeGeometry(.09,.243,10),ouro,[.018,1.572,.851]);
  bico.rotation.x=1.84;bico.scale.z=.528;
  function pena(banca:BancadaMob,cor:string, a:number[], b:number[], c:number[], w:number) {
    const v=(p:number[])=>new T.Vector3(p[0],p[1],p[2]);
    const curva=new T.QuadraticBezierCurve3(v(a),v(b),v(c)), pos:number[]=[],ix:number[]=[];
    const rings=11;
    for(let i=0;i<=rings;i++){
      const t=i/rings, p=curva.getPoint(t), d=curva.getTangent(t);
      const lado=d.clone().cross(new T.Vector3(.12,1,0)).normalize(), normal=lado.clone().cross(d);
      const f=Math.max(.015,Math.sin(Math.PI*t)**.74);
      for(let j=0;j<6;j++){
        const theta=2*Math.PI*j/6;
        const q=p.clone().addScaledVector(lado,Math.cos(theta)*w*f).addScaledVector(normal,Math.sin(theta)*.020*f);
        pos.push(q.x,q.y,q.z);
        if(i<rings){const u=i*6+j,z=i*6+(j+1)%6;ix.push(u,u+6,z,z,u+6,z+6);}
      }
    }
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();
    const p=banca.malha(g,cor);p.material.side=T.DoubleSide;
  }
  for(const s of [-1,1]){
    mh.olho(.018+s*.088,1.655,.737,.032,joia);
    mh.galho(ouro,[[s*.081,1.633,.737,.021],[s*.101,1.676,.685,.027],[s*.104,1.727,.618,.018],[s*.077,1.781,.56,.009]],8);
    const mp=bancadaMob(artic(c,"perna:"+s,[s*.17,.49,-.07]));mp.galho(escuro,[[s*.17,.49,-.07,.082],[s*.22,.29,-.20,.056],[s*.21,.077,-.015,.051]],8);
    const pontos = [s*.21,s*.21-.076,s*.21+.081];
    pontos.forEach((x,i)=>mp.galho(ouro,[[s*.21,.073,-.015,.042],[x,.042,.092,.030],[x,.019,.189-i*.018,.015]],7));
    // Penas de metal sobrepostas, com raque e v?os nos rem?gios.
    const asa=artic(c,"asa:"+s,[s*.22,.62,.33]);for(let j=0;j<7;j++){
      const a=j/6;
      const raiz:[number,number,number]=[s*(.22+.013*j),.62+.026*j,.33-.079*j];
      const meio:[number,number,number]=[s*(.69+.038*j),.67+.089*j,-.09-.072*j];
      const ponta:[number,number,number]=[s*(1.03+.053*j),.74+.091*j,-.58-.067*j+.18*a*a];
      pena(bancadaMob(artic(asa,"pena:"+s+":"+j,raiz)),j%3===0?neve:prata,raiz,meio,ponta,.071-.013*a);
    }
    for(let j=0;j<4;j++){
      pena(bancadaMob(artic(asa,"pena:"+s+":"+(j+7),[s*(.23+j*.021),.81-j*.044,.20])),ouro,[s*(.23+j*.021),.81-j*.044,.20],[s*(.48+j*.041),.91-j*.054,.087],[s*(.73+j*.056),.81-j*.023,-.17-j*.069],.055);
    }
  }
  for(let i=-2;i<=2;i++){
    pena(bancadaMob(artic(ca,"rabo:"+i,[i*.066,.67,-.53])),i%2?prata:neve,[i*.066,.67,-.53],[i*.101,.77,-.81],[i*.144,.92-Math.abs(i)*.04,-1.08+Math.abs(i)*.04],.075);
  }
  for(let i=-1;i<=1;i++){
    mh.gema(ouro,[.017+i*.053,1.746+(.06-.033*Math.abs(i)),.584],[.022,.069,.025]);
  }
  mh.gema("#9c70b4",[.018,1.82,.600],[.032,.045,.021]);
}
