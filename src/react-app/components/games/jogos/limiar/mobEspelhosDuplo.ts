import * as T from "three";
import { bancadaMob,type BancadaMob } from "./malhasBestiario.ts";

export function duploDaMeiaNoite(g:T.Group) {
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="espelhos:duplo:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const corpo=artic(g,"corpo",[.035,1.08,-.057]),m=bancadaMob(corpo),h=artic(corpo,"cabeca",[.009,1.83,-.013]),mh=bancadaMob(h),ca=artic(corpo,"capa",[-.178,1.615,-.098]),mc=bancadaMob(ca);

  const escuro="#27213b", vinho="#573957", moldura="#a88556", ametista="#8d83ae", gelo="#b4d1df";
  const p=(x:number,y:number,z:number)=>[x,y,z] as [number,number,number];
  function faceta(banca:BancadaMob,contorno:[number,number,number][], cor:string, esp:number){
    const sx=contorno.reduce((a,b)=>a+b[0],0)/contorno.length;
    const sy=contorno.reduce((a,b)=>a+b[1],0)/contorno.length;
    const sz=contorno.reduce((a,b)=>a+b[2],0)/contorno.length;
    const verts=[...contorno.flat(),sx,sy,sz+esp,sx,sy,sz-esp];
    const idx:number[]=[];for(let i=0;i<contorno.length;i++){const j=(i+1)%contorno.length;idx.push(i,j,contorno.length,j,i,contorno.length+1);}
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(verts,3));g.setIndex(idx);
    const a=g.toNonIndexed();g.dispose();a.computeVertexNormals();
    const placa=banca.malha(a,cor);placa.material.side=T.DoubleSide;placa.material.roughness=.27;placa.material.metalness=.39;
  }
  m.ovo(escuro,[.033,1.348,-.033],[.29,.37,.16],.19);
  m.ovo(vinho,[.035,1.08,-.057],[.205,.19,.15]);
  for(const s of [-1,1]){
    const z=s===1?.21:-.29;
    const j=artic(corpo,"coxa:"+s,[s*.12,1.12,-.06]),mu=bancadaMob(j),ml=bancadaMob(artic(j,"joelho:"+s,[s*.21,.73,z*.36]));mu.galho(s===1?ametista:escuro,[[s*.12,1.12,-.06,.124],[s*.21,.73,z*.36,.118]],9);mu.ovo(escuro,[s*.21,.73,z*.36],[.116,.116,.115]);ml.galho(s===1?ametista:escuro,[[s*.21,.73,z*.36,.118],[s*.26,.415,z*.87,.077],[s*.26,.11,z,.055]],9);
    ml.ovo(escuro,[s*.26,.078,z+.096],[.088,.078,.172]);
    ml.gema(moldura,[s*.245,.486,z*.85+.061],[.080,.125,.038]);
    const a=p(s*.30,1.57,-.042),b=p(s*.50,s===1?1.26:1.37,s===1?.08:-.20),c=p(s*.63,s===1?1.08:1.64,s===1?.24:-.28);
    const br=artic(corpo,"ombro:"+s,a),mb=bancadaMob(br),mf=bancadaMob(artic(br,"cotovelo:"+s,b));mb.galho(escuro,[[...a,.124],[...b,.086]],10);mb.ovo(escuro,b,[.086,.086,.086]);mf.galho(escuro,[[...b,.086],[...c,.057]],10);
    mf.ovo(s===1?escuro:gelo,c,[.052,.072,.057]);
    faceta(mb,[p(s*.14,1.67,.04),p(s*.34,1.71,-.045),p(s*.51,1.56,-.128),p(s*.36,1.46,.055),p(s*.26,1.49,.103)],s===1?gelo:ametista,.041);
    faceta(mu,[p(s*.12,1.11,.041),p(s*.21,.97,.079),p(s*.27,.71,.079),p(s*.09,.806,.1)],s===1?ametista:vinho,.036);
    mu.galho(moldura,[[s*.122,1.157,.069,.015],[s*.16,1.120,.086,.017],[s*.15,1.076,.10,.013]],7);
  }
  faceta(m,[p(-.15,1.604,.064),p(.12,1.62,.074),p(.24,1.45,.115),p(.08,1.205,.129),p(-.105,1.292,.12),p(-.23,1.46,.05)],"#7784a5",.102);
  m.galho(moldura,[[-.21,1.578,.095,.02],[-.125,1.412,.197,.018],[.053,1.308,.219,.018],[.093,1.23,.149,.014]],9);
  mh.ovo(vinho,[.009,1.83,-.013],[.16,.205,.163],-.16);
  faceta(mh,[p(-.144,1.966,.054),p(.094,2.001,.114),p(.168,1.888,.085),p(.085,1.701,.111),p(-.127,1.768,.135)],gelo,.080);
  mh.galho(escuro,[[-.124,1.888,.140,.024],[-.071,1.870,.177,.02],[-.031,1.857,.198,.012]],7);
  mh.galho(vinho,[[.142,1.933,.143,.018],[.066,1.912,.200,.012],[.021,1.848,.216,.009],[.067,1.805,.181,.010]],7);
  mh.ovo("#b47acc",[.081,1.864,.198],[.029,.016,.013],0,true);
  mc.galho(moldura,[[-.16,1.62,-.14,.026],[-.36,1.632,-.17,.034],[-.51,1.57,-.28,.032],[-.66,1.428,-.484,.027],[-.711,1.339,-.57,.021]],9);
  m.ovo(moldura,[-.178,1.615,-.098],[.071,.056,.046]);
  m.gema("#b47acc",[-.174,1.62,-.054],[.034,.045,.023]);
  for(let j=0;j<5;j++){
    const x=-.45-j*.061, y=1.47-j*.087, z=-.18-j*.102;
    const mp=bancadaMob(artic(ca,"lamina:"+j,[x-.11,y+.196,z]));faceta(mp,[p(x+.211,y+.192,z+.124),p(x-.11,y+.196,z),p(x-.215,y-.22,z-.114),p(x+.066,y-.72,z-.22)],j%2?ametista:vinho,.046);
    mp.galho(moldura,[[x-.11,y+.196,z,.016],[x-.17,y-.01,z-.042,.014],[x-.215,y-.22,z-.114,.010]],7);
  }
  const aro=mh.malha(new T.TorusGeometry(.123,.020,9,23),moldura,[.037,1.80,-.171]);aro.rotation.y=-.2;
}
