import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
import type {P} from "./mobsCobreFormas.ts";

type Secao=[x:number,y:number,z:number,r1:number,r2:number];
export function pelagem(m:BancadaMob,sec:Secao[],corA:string,corB:string,faixas=14,ondula=.032,estrias=false){
 const n=(sec.length-1)*7,curva=new T.CatmullRomCurve3(sec.map(s=>new T.Vector3(s[0],s[1],s[2]))),frames=curva.computeFrenetFrames(n,false);
 const pontos:number[]=[],cores:number[]=[],index:number[]=[];
 const a=new T.Color(corA),b=new T.Color(corB),mistura=new T.Color();
 for(let i=0;i<=n;i++){
   const t=i/n,k=t*(sec.length-1),j=Math.floor(k),d=k-j,proximo=sec[Math.min(j+1,sec.length-1)];
   const x=T.MathUtils.lerp(sec[j][3],proximo[3],d),y=T.MathUtils.lerp(sec[j][4],proximo[4],d),p=curva.getPoint(t);
   for(let s=0;s<faixas;s++){
     const theta=s/faixas*Math.PI*2;
     const sulco=estrias?.029*Math.cos(t*80):0;
     const va=1+sulco+ondula*(Math.cos(theta*8+t*19)+.44*Math.sin(theta*13-t*31));
     const v=p.clone().addScaledVector(frames.normals[i],Math.cos(theta)*x*va).addScaledVector(frames.binormals[i],Math.sin(theta)*y*va);
     pontos.push(v.x,v.y,v.z);
     const estampa=Math.sin(v.z*15+v.x*7+v.y*10)*.11+Math.cos(theta*6+t*21)*.07;
     mistura.copy(a).lerp(b,T.MathUtils.clamp(.22+Math.abs(Math.sin(theta+.65))*.29+estampa+sulco*2.8,0,1));
     cores.push(mistura.r,mistura.g,mistura.b);
     if(i){
       const a0=(i-1)*faixas+s,b0=(i-1)*faixas+(s+1)%faixas;
       index.push(a0,b0,a0+faixas,b0,b0+faixas,a0+faixas);
     }
   }
 }
 for(let j=1;j<faixas-1;j++)index.push(0,j+1,j,n*faixas,n*faixas+j,n*faixas+j+1);
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pontos,3));
 g.setAttribute("color",new T.Float32BufferAttribute(cores,3));g.setIndex(index);g.computeVertexNormals();
 return m.malha(g,"#f7efe8");
}
function casco(m:BancadaMob,[x,y,z]:P,s:number){
  for(const j of [-1,1])pelagem(m,[[x+j*.031,y+.095,z-.025,.030,.034],[x+j*.034,y+.066,z+.008,.039,.049],[x+j*.033,y+.012,z+.041,.036,.054]],"#383335","#565451",10,.012);
  m.galho("#1e2523",[[x,y+.061,z+.061,.006],[x+s*.009,y+.020,z+.081,.004]],5);
}
function chifre(m:BancadaMob,s:number){
 const q:Secao[]=[
  [s*.104,1.063,.449,.057,.069],[s*.133,1.225,.395,.059,.059],[s*.179,1.384,.273,.050,.048],
  [s*.202,1.491,.116,.032,.029],[s*.190,1.511,-.03,.011,.009],
 ];
 pelagem(m,q,"#393631","#8d7862",18,.020,true);
}
export function cabra(g:T.Group){
 const junta=(pai:T.Group,n:string,p:P)=>{const j=new T.Group(),q=new T.Group();j.name="cobre:cabra:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.615,-.088]),m=bancadaMob(c);
 pelagem(m,[[0,.657,-.717,.019,.025],[0,.609,-.641,.113,.151],[0,.629,-.415,.253,.255],[0,.615,-.088,.292,.282],[0,.635,.218,.234,.247],[0,.679,.387,.138,.164],[0,.693,.446,.028,.044]],"#644d42","#a88c71",24);
 const pesc=junta(c,"pescoco",[0,.619,.193]),p=bancadaMob(pesc);pelagem(p,[[0,.619,.193,.186,.178],[0,.752,.317,.171,.154],[0,.910,.433,.135,.127],[0,.988,.481,.096,.100]],"#51453e","#a38d77",20);
 const cab=junta(pesc,"cabeca",[0,.988,.481]),h=bancadaMob(cab);pelagem(h,[[0,1.035,.397,.079,.106],[0,1.040,.519,.114,.137],[0,.998,.659,.103,.098],[0,.931,.780,.064,.074],[0,.917,.834,.042,.051]],"#69574a","#b6a289",20);
 pelagem(bancadaMob(junta(cab,"barba",[0,.892,.640])),[[0,.892,.640,.075,.059],[0,.792,.689,.048,.044],[0,.690,.650,.006,.007]],"#47413b","#8e765c",12);h.ovo("#66564b",[0,.895,.789],[.049,.037,.067],.31);
 for(const s of [-1,1]){
   const o=bancadaMob(junta(cab,"orelha:"+s,[s*.101,1.026,.459]));o.folha("#ac9179",[s*.101,1.026,.459],[s*.274,1.114,.373],[s*.332,1.097,.304],.071,"#765c50");o.folha("#684942",[s*.134,1.036,.462],[s*.247,1.097,.411],[s*.307,1.095,.337],.034,"#936d5f");chifre(h,s);
   h.ovo("#3a332d",[s*.107,1.012,.639],[.039,.038,.045]);h.ovo("#b59e67",[s*.128,1.013,.657],[.019,.023,.019]);h.ovo("#211f1c",[s*.136,1.013,.667],[.012,.007,.013]);h.galho("#816f59",[[s*.087,1.042,.593,.014],[s*.127,1.044,.633,.014],[s*.131,1.037,.673,.008]],6);h.ovo("#33302b",[s*.036,.908,.824],[.019,.011,.012]);
   const frente=.247+s*.075,tras=-.465-s*.044;
   const pf=junta(c,"coxa:"+s+":f",[s*.059,.720,frente]);pelagem(bancadaMob(pf),[[s*.059,.720,frente,.031,.034],[s*.139,.656,frente,.103,.105],[s*.189,.505,frente+.021,.084,.082],[s*.203,.335,frente-.010,.052,.060]],"#654e43","#9e8166",16);
   const jf=junta(pf,"joelho:"+s+":f",[s*.203,.335,frente-.010]);pelagem(bancadaMob(jf),[[s*.203,.35,frente-.010,.056,.065],[s*.203,.335,frente-.010,.052,.060],[s*.188,.130,frente+.035,.031,.041],[s*.190,.105,frente+.04,.030,.033]],"#654e43","#9e8166",16);casco(bancadaMob(junta(jf,"casco:"+s+":f",[s*.19,.105,frente+.049])),[s*.190,.010,frente+.049],s);
   const pt=junta(c,"coxa:"+s+":t",[s*.063,.684,tras]);pelagem(bancadaMob(pt),[[s*.063,.684,tras,.042,.045],[s*.147,.632,tras,.112,.121],[s*.188,.417,tras+.111,.096,.103]],"#624e47","#a1856c",16);
   const jt=junta(pt,"joelho:"+s+":t",[s*.188,.417,tras+.111]);pelagem(bancadaMob(jt),[[s*.188,.432,tras+.111,.097,.104],[s*.188,.417,tras+.111,.096,.103],[s*.204,.281,tras-.020,.057,.063],[s*.205,.123,tras+.061,.039,.043],[s*.205,.105,tras+.065,.035,.04]],"#624e47","#a1856c",16);casco(bancadaMob(junta(jt,"casco:"+s+":t",[s*.205,.105,tras+.065])),[s*.205,.010,tras+.065],s);
   m.galho("#866548",[[s*.109,.822,-.285,.018],[s*.239,.720,-.237,.017],[s*.252,.568,-.176,.018]],6);m.galho("#546c60",[[s*.154,.775,-.376,.013],[s*.228,.723,-.313,.014],[s*.244,.657,-.242,.009]],5);
 }
 pelagem(bancadaMob(junta(c,"cauda",[0,.672,-.596])),[[0,.672,-.596,.069,.073],[-.030,.734,-.756,.044,.047],[-.057,.762,-.808,.008,.012]],"#4c3b31","#8b705c",12);
}
