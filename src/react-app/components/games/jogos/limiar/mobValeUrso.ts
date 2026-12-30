import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";

export function ursoDoEstrato(g:T.Group){const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="vale:urso:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};const body=artic(g,"corpo",[0,1.10,0]),m=bancadaMob(body),h=artic(body,"cabeca",[.10,1.55,.16]),hm=bancadaMob(h);
  const pelo="#705346", ruivo="#85614d", ventre="#916c53", escuro="#4b3841", osso="#c7aa86", areia="#a78670";
  const rocha=new T.IcosahedronGeometry(1,1);
  const lump=(x:number,y:number,z:number,a:number,b:number,c:number,cor:string,rx=0)=>{
    const v=m.malha(rocha,cor,[x,y,z]);v.scale.set(a,b,c);v.rotation.set(rx,x*.56,z*.86);return v;
  };
  m.ovo(pelo,[.018,1.03,-.088],[.46,.558,.352],-.15);
  m.ovo(pelo,[.057,1.378,.032],[.573,.504,.415],.23);
  m.ovo(ventre,[.037,1.062,.177],[.386,.468,.225],-.13);
  hm.ovo(ruivo,[.117,1.652,.217],[.389,.36,.354],.26);
  hm.ovo(pelo,[.165,1.809,.336],[.309,.252,.279],.12);
  hm.ovo(ventre,[.192,1.713,.511],[.220,.145,.218],.18);
  hm.ovo(escuro,[.198,1.754,.694],[.106,.056,.049],.01);
  for(let j=0;j<3;j++)hm.galho("#866554",[[.111-j*.041,1.827-j*.03,.563,.011],[.092-j*.046,1.817-j*.03,.576,.016],[.02-j*.019,1.79-j*.031,.544,.009]],7);
  bancadaMob(artic(h,"mandibula",[.19,1.70,.49])).galho(escuro,[[.03,1.677,.563,.026],[.115,1.631,.645,.021],[.203,1.62,.695,.018],[.273,1.655,.641,.022],[.351,1.704,.572,.023]],10);
  for(const s of [-1,1]){
    const x=.125+s*.254;
    hm.ovo(pelo,[x,1.994,.217],[.115,.129,.085],-.11);
    hm.ovo(escuro,[x,2.016,.276],[.065,.082,.033],-.07);
    hm.olho(.167+s*.129,1.837,.551,.044,"#d89865");
    hm.galho(escuro,[[.166+s*.047,1.879,.561,.045],[.164+s*.127,1.899,.539,.046],[.165+s*.224,1.876,.48,.048]],9);
    const leg=artic(body,"coxa:"+s,[s*.267,.77,-.046]),lm=bancadaMob(leg);lm.ovo(pelo,[s*.283,.679,-.084],[.218,.324,.297],.17);
    const k:[number,number,number]=[s*.365,.426,-.049];lm.galho(pelo,[[s*.267,.725,-.046,.190],[...k,.158]],12);const fm=bancadaMob(artic(leg,"canela:"+s,k));fm.ovo(pelo,k,[.159,.160,.159]);fm.galho(pelo,[[...k,.158],[s*.352,.127,.057,.129]],12);
    fm.ovo(escuro,[s*.345,.110,.203],[.178,.110,.211]);
    for(let i=-1;i<=1;i++)fm.ovo(osso,[s*.341+i*.082,.038,.367],[.029,.038,.066],-.20);
    const y=s===1?1.16:.80,xarm=s===1?.787:-.651,zarm=s===1?.51:.36;
    const arm=artic(body,"braco:"+s,[s*.420,1.415,.073]),am=bancadaMob(arm);am.ovo(pelo,[s*.482,1.419,.038],[.225,.342,.23],s*.15);
    const k2:[number,number,number]=[s*.635,(1.45+y)*.49,zarm*.5];am.galho(pelo,[[s*.420,1.415,.073,.202],[...k2,.166]],12);const af=bancadaMob(artic(arm,"antebraco:"+s,k2));af.ovo(pelo,k2,[.166,.168,.166]);af.galho(pelo,[[...k2,.166],[xarm,y,zarm,.134]],12);
    af.ovo(escuro,[xarm+s*.033,y-.058,zarm+.086],[.154,.153,.184],.15);
    for(let i=-1;i<=1;i++){
      const x=xarm+s*.027+i*.072;
      af.galho(osso,[[x,y-.091,zarm+.16,.036],[x+s*.022,y-.155,zarm+.217,.031],[x+s*.031,y-.225,zarm+.241,.011]],8);
    }
    for(let i=0;i<4;i++){
      const y=1.417+.103*i,x=s*(.47-i*.037),z=.02-.066*i;
      lump(x,y,z,.147-i*.015,.139-i*.014,.217-i*.013,i%2?osso:areia,.29*s);
      const a=.1+.019*i;
      m.galho(areia,[[x+s*.072,y+a,z+.02,.018],[x+s*.091,y+.037,z+.124,.019],[x+s*.106,y-.040,z+.141,.013]],7);
    }
  }
  for(let i=0;i<6;i++){
    const x=.036+.10*Math.sin(i*.9),y=.88+i*.14,z=-.388-.009*i;
    lump(x,y,z,.149,.107,.102,i%2?osso:areia,-.18);
  }
  const c=m.ovo(pelo,[.009,.770,-.385],[.139,.127,.159],.27);c.rotation.z=.12;
}
