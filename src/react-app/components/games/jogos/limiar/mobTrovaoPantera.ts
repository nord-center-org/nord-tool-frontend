import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const noite="#394658", cinza="#687886", cantos="#af865e", aço="#9da9ab";
function lombada(m:BancadaMob,j:number){
  const p:number[]=[],ix:number[]=[],rgb:number[]=[],g=new T.BufferGeometry();
  const azul=new T.Color("#4c627b"),ardósia=new T.Color("#9ea8af");
  for(let i=0;i<=12;i++)for(let k=0;k<=19;k++){
    const u=i/12,v=(k/19-.5)*2,a=v*1.18,z=.271-j*.112-u*.091;
    p.push(Math.sin(a)*(.207-.012*j)+.011*Math.cos(j),.551+Math.cos(a)*(.173-.010*j)+.020*Math.sin(Math.PI*u),z+.026*v*v);
    const c=azul.clone().lerp(ardósia,u**4*.48+.11*Math.sin(v*51+j*11)**2);rgb.push(c.r,c.g,c.b);
    if(i&&k){const b=i*20+k;ix.push(b-21,b-20,b,b-21,b,b-1);}
  }
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();m.malha(g,"#d2e0f0");
}
export function panteraDaChuva(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="trovao:pantera:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.503,-.062]),m=bancadaMob(c),h=junta(c,"cabeca",[.031,.481,.343]),mh=bancadaMob(h),mt=bancadaMob(junta(c,"cauda",[0,.467,-.449]));

  m.galho(noite,[[0,.431,-.489,.139],[-.015,.484,-.269,.209],[0,.503,-.062,.199],[.035,.514,.215,.231],[.031,.481,.343,.160]],15);
  for(let j=0;j<6;j++)lombada(bancadaMob(junta(c,"lombada:"+j,[0,.551,.271-j*.112])),j);
  mh.ovo(noite,[.006,.497,.390],[.184,.166,.200],-.17);
  mh.ovo(cinza,[.008,.432,.543],[.139,.088,.151],.21);
  mh.ovo("#28374a",[.013,.458,.661],[.083,.041,.034]);
  mh.galho("#687180",[[-.128,.399,.565,.012],[0,.381,.664,.016],[.128,.403,.565,.012]],7);
  for(const s of [-1,1]){
    mh.folha(cinza,[s*.113,.592,.345],[s*.142,.698,.278],[s*.202,.736,.213],.055,aço);
    mh.olho(s*.101,.518,.568,.035,"#b8e0f3");
    mh.galho(crista(s),[[s*.088,.561,.560,.021],[s*.139,.560,.530,.024],[s*.170,.521,.499,.018]],7);
    for(const z of [-.388,.241]){
      const front=z>0,y=front?.267:.234;
      const kz=z-(front?.008:.05),j=junta(c,"coxa:"+s+":"+z,[s*.129,.475,z]),mu=bancadaMob(j),ml=bancadaMob(junta(j,"perna:"+s+":"+z,[s*.182,y,kz]));
 mu.galho(noite,[[s*.129,.475,z,.081],[s*.182,y,kz,.066]],9);mu.ovo(noite,[s*.182,y,kz],[.066,.066,.066]);ml.galho(noite,[[s*.182,y,kz,.066],[s*.201,.119,z-(front?.032:.001),.043],[s*.208,.064,z+.066,.037]],9);
      ml.ovo(cinza,[s*.204,.046,z+.082],[.068,.046,.088],.12);
      for(let j=-1;j<=1;j++)ml.galho(aço,[[s*.206+j*.030,.043,z+.131,.012],[s*.206+j*.035,.018,z+.164-Math.abs(j)*.015,.005]],5);
    }
    m.galho(cantos,[[s*.076,.603,.404,.013],[s*.159,.591,.354,.017],[s*.206,.538,.274,.016],[s*.223,.461,.171,.010]],6);
  }
  const cauda:[number,number,number,number][]=[[0,.467,-.449,.057],[.034,.499,-.597,.049],[.140,.458,-.746,.040],[.249,.388,-.816,.034],[.379,.425,-.776,.028],[.453,.573,-.681,.020],[.474,.657,-.581,.012]];
  mt.galho(noite,cauda,9).name="trovao:pantera:malhaCauda";
  for(let j=2;j<6;j++){
    const [x,y,z,r]=cauda[j], a=mt.malha(new T.TorusGeometry(r,.009,6,14),j%2?aço:cantos,[x,y,z]);a.rotation.y=j*.18;a.name="trovao:pantera:anel:"+j;
  }
  mt.gema("#a4d6ee",[.475,.675,-.559],[.031,.047,.031]).name="trovao:pantera:extremo";
}
function crista(s:number){return s===1?"#576c80":"#607489";}
