import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const pêlo="#515a69",neve="#b3b2b3",cobre="#a67652",ferro="#3c4755";
function bobina(m:BancadaMob){
  const eixo=m.malha(new T.CylinderGeometry(.116,.116,.346,18),ferro,[0,.39,-.133]);eixo.rotation.z=Math.PI/2;
  for(const s of [-1,1]){
    const o=m.malha(new T.CylinderGeometry(.146,.146,.045,16),ferro,[s*.183,.39,-.133]);o.rotation.z=Math.PI/2;
    for(let k=0;k<6;k++){
      const a=k*Math.PI/3; m.ovo(cobre,[s*.209,.39+Math.cos(a)*.112,-.133+Math.sin(a)*.112],[.013,.016,.014]);
    }
  }
  const cruz:[number,number,number,number][]=[];
  for(let i=0;i<=57;i++){const t=i/57,a=t*18*Math.PI;
    cruz.push([-.161+t*.32,.39+.119*Math.cos(a),-.133+.119*Math.sin(a),.012]);
  }
  m.galho(cobre,cruz,5);
  m.galho("#b78861",[[.138,.40,-.037,.015],[.156,.483,.029,.013],[.092,.505,.161,.010],[.112,.466,.225,.008]],6);
  m.gema("#a8d3e0",[.113,.472,.229],[.026,.037,.024]);
}
export function furaoDeBobina(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="trovao:furao:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.277,-.12]),m=bancadaMob(c),h=junta(c,"cabeca",[.075,.261,.254]),mh=bancadaMob(h);
 const mb=bancadaMob(junta(c,"bobina",[0,.39,-.133])),mt=bancadaMob(junta(c,"cauda",[0,.279,-.414]));

  m.galho(pêlo,[[0,.277,-.430,.113],[-.031,.283,-.229,.175],[.013,.238,.058,.149],[.075,.261,.254,.133],[.105,.290,.40,.098]],15);
  m.ovo(neve,[.075,.205,.189],[.130,.112,.219],.12);
  mh.ovo(pêlo,[.101,.291,.402],[.124,.105,.133],-.08);
  mh.ovo(neve,[.110,.250,.490],[.114,.069,.126],-.08);
  mh.ovo("#2a313d",[.126,.267,.587],[.041,.026,.021]);
  bobina(mb);
  for(const s of [-1,1]){
    const x=.106+s*.089;
    mh.ovo(pêlo,[x,.364,.358],[.046,.048,.029]);
    mh.ovo("#9b929b",[x,.369,.380],[.031,.031,.015]);
    mh.ovo(ferro,[.114+s*.080,.303,.486],[.044,.040,.042]);
    mh.olho(.113+s*.098,.316,.508,.023,"#bfd2df");
    for(const j of [-1,1])mh.galho("#dad0c5",[[.124+s*.084,.254+j*.014,.530,.003],[.127+s*.156,.249+j*.029,.558-j*.031,.002],[.127+s*.187,.257+j*.028,.575-j*.054,.001]],4);
    for(const z of [-.304,.244]){
      const d=z>0?.067:-.022;const mp=bancadaMob(junta(c,"pata:"+s+":"+z,[d+s*.091,.243,z]));
      mp.galho(pêlo,[[d+s*.091,.243,z,.059],[d+s*.132,.126,z-.017,.044],[d+s*.147,.046,z+.041,.030]],8);
      for(let k=-1;k<=1;k++)mp.galho(neve,[[d+s*.148+k*.017,.044,z+.034,.016],[d+s*.156+k*.020,.012,z+.077,.009]],5);
    }
    m.galho("#766354",[[s*.113,.226,-.147,.020],[s*.168,.319,-.155,.018],[s*.156,.407,-.110,.019]],6);
  }
  mt.galho(pêlo,[[0,.279,-.414,.076],[-.065,.232,-.515,.063],[-.183,.199,-.614,.046],[-.327,.223,-.644,.030],[-.414,.243,-.563,.010]],9);
}
