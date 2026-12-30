import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";

export function raptorDaFalha(g:T.Group){const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="vale:raptor:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};const c=artic(g,"corpo",[0,.92,0]),m=bancadaMob(c),h=artic(c,"pescoco",[.017,.959,.141]),hm=bancadaMob(h),j=artic(h,"mandibula",[.04,1.455,.712]),jm=bancadaMob(j),tail=artic(c,"cauda",[0,.943,-.465]),tm=bancadaMob(tail);
  const carne="#876256", placa="#ac8c6e", marfim="#cab098", escuro="#503644", brasa="#d28f66";
  m.ovo(carne,[0,.96,-.101],[.316,.277,.556],.13);
  m.ovo(placa,[0,.852,.066],[.267,.182,.320],-.06);
  hm.galho(carne,[[.017,.959,.141,.210],[.046,1.163,.319,.159],[.067,1.377,.474,.130],[.039,1.529,.621,.149]],13);
  hm.rocha(marfim,[.046,1.535,.685],[.205,.158,.237],.14);
  hm.ovo(placa,[.045,1.481,.850],[.171,.094,.245],.07);
  jm.galho(escuro,[[.04,1.455,.712,.100],[.045,1.436,.872,.093],[.045,1.417,1.027,.054]],9);
  jm.ovo(carne,[.054,1.390,.880],[.145,.059,.191],.18);
  hm.ovo(escuro,[.048,1.49,1.038],[.069,.041,.036],-.16);
  tm.galho(carne,[[0,.943,-.465,.199],[-.082,.895,-.797,.128],[-.244,.827,-1.100,.085],[-.455,.812,-1.318,.057],[-.745,.877,-1.366,.039],[-.969,1.026,-1.291,.012]],12);
  for(const s of [-1,1]){
    const x=s*(s===1?.251:.233), z=s===1?.146:-.177;
    const l=artic(c,"coxa:"+s,[x,.827,z-.135]),lm=bancadaMob(l);lm.ovo(carne,[x,.755,z-.113],[.172,.278,.23],-.47);
    const k:[number,number,number]=[x+s*.055,.534,z+.104];lm.galho(carne,[[x,.827,z-.135,.139],[...k,.124]],11);const fm=bancadaMob(artic(l,"canela:"+s,k));fm.ovo(carne,k,[.125,.126,.125]);fm.galho(carne,[[...k,.124],[x+s*.081,.301,z-.058,.069],[x+s*.094,.108,z+.121,.042]],11);
    fm.ovo(escuro,[x+s*.094,.075,z+.211],[.084,.075,.131]);
    for(let i=-1;i<=1;i++){
      fm.galho(placa,[[x+s*.094+i*.042,.066,z+.235,.037],[x+s*.097+i*.067,.027,z+.355,.024],[x+s*.105+i*.081,.012,z+.426-Math.abs(i)*.056,.013]],8);
    }
    fm.galho(marfim,[[x+s*.127,.118,z+.243,.043],[x+s*.134,.171,z+.327,.031],[x+s*.135,.146,z+.403,.011]],10);
    const am=bancadaMob(artic(c,"braco:"+s,[s*.133,.997,.255]));am.galho(carne,[[s*.133,.997,.255,.084],[s*.271,.929,.385,.066],[s*.249,.845,.558,.044],[s*.227,.791,.652,.031]],9);
    for(let i=-1;i<=1;i++)am.galho(escuro,[[s*.23+i*.034,.804,.636,.026],[s*.223+i*.048,.766,.705,.020],[s*.22+i*.052,.726,.739,.012]],7);
    hm.olho(.045+s*.151,1.567,.853,.037,brasa);
    hm.galho(marfim,[[.043+s*.078,1.621,.834,.04],[.042+s*.160,1.622,.759,.049],[.043+s*.188,1.576,.666,.034]],8);
    for(let i=0;i<4;i++){
      const z=.78+i*.047,y=1.437-i*.009;
      const d=hm.malha(new T.ConeGeometry(.017,.055,7),marfim,[.047+s*(.121-i*.008),y,z]);d.rotation.z=Math.PI;
    }
    m.galho(marfim,[[s*.197,.996,.13,.047],[s*.264,1.067,-.041,.05],[s*.295,1.046,-.218,.034],[s*.238,.991,-.335,.023]],8);
  }
  const espinha=new T.Shape();espinha.moveTo(-.040,0);espinha.lineTo(.047,0);espinha.lineTo(.036,.109);espinha.lineTo(-.016,.201);espinha.lineTo(-.062,.092);espinha.closePath();
  const espiga=new T.ExtrudeGeometry(espinha,{depth:.034,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1});
  for(let i=0;i<12;i++){
    const t=i/11,z=.31-t*1.44,x=-.452*t*t,y=1.127-.207*t+.035*Math.cos(i*.84);
    const a=(z<-.465?tm:m).malha(espiga,i%3?placa:marfim,[x,y,z]);a.rotation.set(-.29,.8+.27*Math.sin(i*.91),.11*Math.cos(i));a.scale.set(1+.23*Math.sin(i*.83),1.12-.56*t,1.04);
  }
  hm.galho(escuro,[[.058,1.662,.721,.014],[.095,1.628,.822,.013],[.072,1.603,.872,.018],[.098,1.574,.915,.009]],7);
}
