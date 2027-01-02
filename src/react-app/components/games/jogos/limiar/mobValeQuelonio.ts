import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";

export function quelonioDaLaje(g:T.Group){const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="vale:quelonio:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};const c=artic(g,"corpo",[0,.40,-.04]),m=bancadaMob(c),h=artic(c,"cabeca",[0,.39,.43]),hm=bancadaMob(h),jm=bancadaMob(artic(h,"mandibula",[0,.30,.76]));
  const terra="#806558", calcario="#c3aa84", escuro="#54444a", pardo="#9e795c", marfim="#dabf97";
  m.ovo(escuro,[0,.36,-.044],[.57,.22,.742],.02);
  hm.ovo(terra,[0,.463,.49],[.332,.184,.376],-.17);
  hm.ovo(pardo,[0,.336,.755],[.258,.174,.303],.24);
  jm.ovo(terra,[0,.261,.9],[.213,.081,.193],.21);
  jm.galho(escuro,[[-.158,.291,.935,.024],[-.071,.282,1.028,.023],[0,.255,1.061,.024],[.082,.283,1.025,.024],[.166,.289,.923,.023]],8);
  const laje=(raio:number,altura:number,x:number,y:number,z:number,lem:number,cor:string)=>{
    const contorno=new T.Shape();
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,d=raio*(1+Math.cos(i*1.573)*.13+Math.sin(i*2.317)*.077-(i===9?.13:0)+(i===2?.123:0));
      const X=Math.cos(a)*d,Z=Math.sin(a)*d*lem;
      if(i===0)contorno.moveTo(X,Z);else contorno.lineTo(X,Z);
    }
    contorno.closePath();
    const g=new T.ExtrudeGeometry(contorno,{depth:altura,bevelEnabled:true,bevelSize:.027,bevelThickness:.021,bevelSegments:1,steps:1});
    g.rotateX(-Math.PI/2);
    const p=g.getAttribute("position");
    if(raio>.37){
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),z=p.getZ(i);p.setY(i,p.getY(i)+.033*Math.sin(5*x+3*z)+.022*Math.cos(z*10-x*3)-.007);
      }
      g.computeVertexNormals();
    }
    return m.malha(g,cor,[x,y,z]);
  };
  laje(.566,.102,.012,.469,-.101,1.38,pardo).rotation.y=.103;
  laje(.527,.073,-.011,.567,-.105,1.36,terra).rotation.y=.067;
  laje(.492,.091,-.038,.637,-.111,1.30,calcario).rotation.y=.053;
  laje(.419,.062,-.061,.714,-.154,1.24,"#b08c6d").rotation.y=.094;
  const placa=laje(.308,.023,-.097,.77,-.195,1.21,pardo);placa.rotation.y=-.08;
  const foss:[number,number,number,number][]=[];
  for(let i=0;i<=20;i++){
    const q=i/20,a=q*Math.PI*4.5,r=.016+q*.214;
    foss.push([-.088+Math.cos(a)*r,.819,-.18+Math.sin(a)*r*1.12,.012+.009*q]);
  }
  m.galho(marfim,foss,8);
  for(let i=2;i<15;i++){
    const [x,y,z]=foss[i],q=i/20,a=q*Math.PI*4.5;
    m.galho(calcario,[[x,y-.002,z,.010],[x-.03*Math.cos(a),y,z-.034*Math.sin(a),.0065]],6);
  }
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const z=-.55+j*.3, x=s*(.35+.14*Math.sin(j*.91));
      m.galho(terra,[[x*.79,.749-.028*j,z-.052,.012],[x*.93,.713-.012*j,z+.043,.010],[x,.654-.012*j,z+.025,.010]],6);
    }
    const f=bancadaMob(artic(c,"frente:"+s,[s*.347,.318,.29]));f.galho(terra,[[s*.347,.318,.29,.168],[s*.559,.262,.322,.152],[s*.638,.12,.429,.111]],10);
    const l=bancadaMob(artic(c,"tras:"+s,[s*.325,.298,-.481]));l.galho(terra,[[s*.325,.298,-.481,.161],[s*.508,.22,-.489,.133],[s*.528,.11,-.36,.091]],10);
    f.ovo(escuro,[s*.629,.061,.462],[.134,.061,.128]);
    l.ovo(escuro,[s*.531,.068,-.328],[.106,.068,.123]);
    for(let i=-1;i<=1;i++){
      f.ovo(calcario,[s*.63+i*.065,.031,.554],[.027,.031,.052]);
      l.ovo(calcario,[s*.531+i*.051,.037,-.242],[.022,.037,.042]);
    }
    hm.olho(s*.169,.386,.904,.044,"#d5785d");
    hm.galho(calcario,[[s*.184,.414,.847,.050],[s*.224,.46,.81,.037],[s*.273,.503,.733,.017]],8);
  }
  bancadaMob(artic(c,"cauda",[0,.348,-.658])).galho(terra,[[0,.348,-.658,.089],[.059,.274,-.827,.065],[.126,.207,-.98,.041],[.252,.217,-1.058,.017]],10);
}
