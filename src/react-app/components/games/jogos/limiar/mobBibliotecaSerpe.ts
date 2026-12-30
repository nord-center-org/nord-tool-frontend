import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const pergaminho="#d6b78b", cobre="#ab8054",veludo="#553442",sombra="#30252f";
export const TRAJETO_BIB_SERPE=[
  [-.26,.076,.19,.062],[-.43,.089,.43,.085],[-.15,.103,.68,.109],[.33,.136,.633,.140],[.683,.181,.329,.166],[.598,.220,-.16,.195],[.213,.265,-.437,.221],[-.332,.321,-.405,.230],[-.534,.522,-.153,.216],[-.418,.833,-.117,.202],[-.221,1.142,-.119,.198],[.023,1.392,-.105,.191],[.154,1.538,.088,.182],[.123,1.509,.232,.150],
] as const;
function dobradura(m:BancadaMob,s:number,k:number){
  const g=new T.BufferGeometry(),p:number[]=[],ix:number[]=[],rgb:number[]=[];
  const seco=new T.Color(pergaminho),úmido=new T.Color("#8d5a51");
  for(let i=0;i<=15;i++)for(let j=0;j<=9;j++){
    const u=i/15,v=j/9,h=Math.sin(Math.PI*u)**.72;
    const x=.16+u*(.48+k*.015)+h*v*.121;
    p.push(s*x,(1.50+u*.256-h*v*.178)-k*.085+.018*v*Math.sin(u*20),.174-u*.405-v*.072-k*.078);
    const co=seco.clone().lerp(úmido,v**3*.63+.13*Math.cos(u*31-k*2)**2);
    rgb.push(co.r,co.g,co.b);
    if(i&&j){const b=i*10+j;ix.push(b-11,b-10,b,b-11,b,b-1);}
  }
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();m.malha(g,"#fff1d6");
  m.galho(cobre,[[.12+s*.13,1.50-k*.085,.174-k*.078,.013],[s*.41,1.623-k*.085,-.016-k*.078,.011],[s*(.64+k*.015),1.756-k*.085,-.231-k*.078,.003]],6);
}
export function serpeArquivo(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="biblioteca:serpe:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,0,0]),m=bancadaMob(c);
  m.galho(veludo,TRAJETO_BIB_SERPE.map(([x,y,z,r])=>[x,y,z,r]),16).name="biblioteca:serpe:pele";
  const linha=new T.CatmullRomCurve3(TRAJETO_BIB_SERPE.map(([x,y,z])=>new T.Vector3(x,y,z)));
  for(let i=1;i<=30;i++){
    const u=i/32,p=linha.getPointAt(u),t=linha.getTangentAt(u).normalize(),left=new T.Vector3(0,1,0).cross(t).normalize(),up=t.clone().cross(left).normalize();
    const q=linha.getUtoTmapping(u,0)*(TRAJETO_BIB_SERPE.length-1),i0=Math.floor(q);
    const r=T.MathUtils.lerp(TRAJETO_BIB_SERPE[i0][3],TRAJETO_BIB_SERPE[Math.min(i0+1,TRAJETO_BIB_SERPE.length-1)][3],q-i0);
    const g=T.MathUtils.lerp(.70,.91,u);
    for(const a of [-1.03,0,1.03]){
      const n=up.clone().multiplyScalar(Math.cos(a)).addScaledVector(left,Math.sin(a));
      const v=p.clone().addScaledVector(n,r*g+.012);
      const o=m.malha(new T.CylinderGeometry(r*.43,r*.40,.046,6),a===0?cobre:(i%2?"#806660":"#947057"),[v.x,v.y,v.z]);
      o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),n);o.userData.serpeU=u;o.name="biblioteca:serpe:escama:"+i+":"+a;
    }
    if(i%2===0){
      const v=p.clone().addScaledVector(up,-r*.810);
      const o=m.malha(new T.SphereGeometry(1,10,6),i%4===0?"#b99678":"#bd9b7c",[v.x,v.y,v.z]);
      o.scale.set(r*.64,.044,r*.39);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),up);o.userData.serpeU=u;o.name="biblioteca:serpe:ventre:"+i;
    }
  }
  const head=junta(c,"cabeca",[.123,1.509,.232]),mh=bancadaMob(head);mh.ovo("#66434b",[.118,1.502,.279],[.247,.198,.253],-.11);
  mh.ovo("#8a6354",[.113,1.446,.435],[.178,.094,.191],-.13);
  bancadaMob(junta(head,"mandibula",[.12,1.433,.454])).galho(sombra,[[-.037,1.433,.454,.017],[.12,1.407,.611,.015],[.270,1.439,.462,.017]],6);
  mh.ovo("#a97d62",[.117,1.485,.511],[.128,.070,.120],-.06);
  for(const s of [-1,1]){
    const x=.12+s*.174;
    for(let j=0;j<4;j++)dobradura(bancadaMob(junta(head,"gola:"+s+":"+j,[.12+s*.13,1.50-j*.085,.174-j*.078])),s,j);
    mh.olho(x,1.546,.435,.045,"#f4bf6d");
    mh.galho("#725042",[[x-s*.067,1.563,.452,.017],[x,1.574,.450,.018],[x+s*.048,1.587,.402,.012]],6);
    mh.galho("#a97b52",[[x-s*.063,1.562,.443,.024],[x,1.608,.425,.028],[x+s*.05,1.594,.360,.021]],7);
    mh.galho("#6b4d43",[[.12+s*.127,1.627,.212,.052],[.12+s*.186,1.790,.151,.037],[.12+s*.253,1.896,.042,.021],[.12+s*.282,1.92,-.057,.005]],8);
    mh.galho("#d6bb8c",[[.119+s*.123,1.435,.536,.015],[.117+s*.124,1.384,.547,.009],[.114+s*.102,1.369,.550,.003]],6);
  }
  mh.gema("#e3af7e",[.119,1.654,.394],[.048,.063,.028]).name="biblioteca:serpe:gema";
}
