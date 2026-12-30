import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";

export function cervoDaCascata(g:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="pomar:cervo:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g,"corpo",[0,.913,-.18]),m=bancadaMob(c),n=artic(c,"pescoco",[0,1.06,.375]),mn=bancadaMob(n),head=artic(n,"cabeca",[0,1.746,.644]),mh=bancadaMob(head),mt=bancadaMob(artic(c,"cauda",[0,.993,-.781]));

  const dourado="#b0986e", canela="#94674c", escuro="#56443b", erva="#728559", agua="#609b96", espuma="#a4d2b8";
  const corpo=m.ovo(canela,[0,.913,-.18],[.35,.365,.73],.08);
  corpo.material.roughness=.88;
  m.ovo(dourado,[0,.755,-.11],[.274,.203,.515],-.09);
  m.ovo(canela,[0,1.028,.38],[.32,.365,.373],-.25);
  mn.galho(canela,[[0,1.06,.375,.28],[.036,1.328,.425,.212],[.031,1.559,.527,.145],[.0,1.746,.644,.108]],15);
  mn.galho(dourado,[[.008,1.085,.633,.114],[.038,1.32,.60,.124],[.024,1.548,.637,.087],[.009,1.669,.702,.067]],10);
  mh.ovo(canela,[0,1.741,.725],[.174,.157,.214],.22);
  mh.ovo(dourado,[0,1.657,.873],[.12,.09,.19],.12);
  mh.ovo(escuro,[0,1.669,1.017],[.082,.049,.056],-.18);
  mt.galho(canela,[[0,.993,-.781,.089],[.068,1.022,-.866,.060],[.084,1.073,-.988,.030]],9);
  const gotaGeo=new T.IcosahedronGeometry(1,1);
  for(const s of [-1,1]){
    for(let k=0;k<2;k++){
      const frente=k===0,x=s*(frente?.203:.255),z=(frente?.362:-.625)+(s===-1?.083:0), t=frente?.11:-.14;
      const u=artic(c,"coxa:"+s+":"+k,[x,.859,z]),mu=bancadaMob(u),kz=z+(frente?.042:-.082),ml=bancadaMob(artic(u,"joelho:"+s+":"+k,[x+s*.018,.60,kz]));mu.ovo(canela,[x,.85,z],[frente?.131:.173,frente?.237:.257,frente?.178:.222],t);
      mu.galho(canela,[[x,.859,z,.106],[x+s*.018,.60,kz,.083]],10);mu.ovo(canela,[x+s*.018,.60,kz],[.083,.083,.083]);ml.galho(canela,[[x+s*.018,.60,kz,.083],[x+s*.028,.40,z+(frente?.004:-.174),.057],[x+s*.052,.089,z+(frente?.013:.033),.039]],10);
      for(const f of [-1,1])ml.ovo(escuro,[x+s*.053+f*.031,.061,z+.05],[.033,.061,.091]);
    }
    mh.olho(s*.123,1.781,.872,.042,"#c0d3a2");
    const mo=bancadaMob(artic(head,"orelha:"+s,[s*.095,1.826,.65]));mo.folha(canela,[s*.095,1.826,.65],[s*.252,1.919,.56],[s*.354,1.975,.527],.071,dourado);
    mo.folha("#ab8068",[s*.148,1.847,.661],[s*.258,1.929,.587],[s*.32,1.966,.558],.041,dourado);
    const z=s===1?.19:.25, h=s===1?.11:0;
    const a=artic(head,"galhada:"+s,[s*.101,1.858,.66]),ma=bancadaMob(a);ma.galho(escuro,[[s*.101,1.858,.66,.061],[s*.24,2.0,.547,.055],[s*.446,2.205+h,.42,.054],[s*.653,2.376+h,z+.05,.043],[s*.816,2.457+h,z-.12,.032],[s*.893,2.59+h,z-.218,.013]],11);
    ma.galho(dourado,[[s*.182,1.965,.584,.03],[s*.378,2.071,.439,.042],[s*.440,2.283+h,.487,.028],[s*.509,2.433+h,.438,.013]],9);
    ma.galho(dourado,[[s*.613,2.344+h,.288,.034],[s*.714,2.483+h,.375,.031],[s*.759,2.633+h,.363,.020],[s*.80,2.708+h,.303,.008]],8);
    ma.galho(escuro,[[s*.776,2.452+h,z-.08,.029],[s*.943,2.465+h,z-.168,.023],[s*1.031,2.569+h,z-.209,.010]],8);
    for(let k=0;k<3;k++){
      const x=s*(.488+k*.15),y=2.269+k*.111+h,zp=.391-k*.14;
      const mb=bancadaMob(artic(a,"broto:"+s+":"+k,[x,y,zp]));mb.folha(k%2?erva:"#8da263",[x,y,zp],[x+s*.02,y+.110,zp+.068],[x-s*.056,y+.188,zp+.099],.052,"#9e9d5f");
      mb.folha(erva,[x,y,zp],[x+s*.091,y+.092,zp-.043],[x+s*.144,y+.156,zp-.072],.047,"#9e9d5f");
    }
    for(let k=0;k<3;k++){
      const x=s*(.515+k*.071),z=.327-k*.057,y=2.291+h+.035*k;
      ma.galho(k===1?espuma:agua,[[x,y,z,.025],[x+s*.083,y-.09,z+.041,.028],[x+s*.093,y-.269-k*.066,z+.049,.022],[x+s*.084,y-.375-k*.093,z+.108,.011]],9,k===1).name="pomar:cervo:agua:"+s+":"+k;
      const gota=ma.malha(gotaGeo,espuma,[x+s*.085,y-.427-k*.10,z+.135],true);gota.scale.set(.018,.044,.016);gota.name="pomar:cervo:gota:"+s+":"+k;
    }
    for(let k=0;k<7;k++){
      const t=k/6, z=-.690+t*.87;
      const x=s*(.265+.064*Math.sin(t*Math.PI)), y=.996+.074*Math.sin(2*t)+.024*Math.cos(k*1.9);
      const p=m.malha(gotaGeo,k%2?espuma:"#a5ab6b",[x,y,z]);
      p.scale.set(.022,.025,.036);
    }
  }
  bancadaMob(artic(head,"gema",[0,1.845,.871])).gema("#80b8a5",[0,1.845,.871],[.046,.063,.026]);
  mh.galho(dourado,[[-.078,1.846,.789,.019],[-.04,1.869,.845,.019],[.001,1.887,.861,.016],[.045,1.868,.845,.020],[.077,1.842,.784,.019]],8);
}
