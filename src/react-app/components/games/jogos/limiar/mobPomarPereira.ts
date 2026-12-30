import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";

export function pereiraDaEspaldeira(g:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="pomar:pereira:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g,"corpo",[.04,.27,-.04]),m=bancadaMob(c);

  type V=[number,number,number];
  const madeira="#644837", casca="#947456", palha="#aa9361", verde="#617b4e", novo="#8ca663";
  m.galho(madeira,[[.04,.27,-.04,.204],[.08,.63,-.068,.245],[.008,.94,-.08,.216],[-.039,1.30,-.10,.15],[-.012,1.56,-.087,.09],[.07,1.77,-.02,.051]],15);
  for(const s of [-1,1]){
    const mr=bancadaMob(artic(c,"raiz:"+s,[s*.116,.57,-.05]));mr.galho(madeira,[[s*.116,.57,-.05,.139],[s*.242,.34,-.046,.122],[s*.328,.103,.051,.086],[s*.426,.047,.172,.046]],12);
    for(let k=0;k<3;k++){
      const q=s*(.32+k*.084);
      mr.galho(k===1?palha:casca,[[s*.319,.111,.061,.059],[q,.072,.217+.023*k,.042],[q+s*.037,.028,.334-.046*k,.025]],8);
    }
    for(let j=0;j<3;j++){
      const h=.77+j*.355,corda=j*.101,profundidade=[.23,-.25,.07][j];
      const r=artic(c,"ramo:"+s+":"+j,[s*.07,h,-.09]),mb=bancadaMob(r);mb.galho(madeira,[[s*.07,h,-.09,.093-j*.016],[s*(.405-corda),h+.127,-.12+profundidade*.50,.077-j*.016],[s*(.68-corda),h+.119,-.09+profundidade*.78,.064-j*.014],[s*(.96-corda),h+.203,-.071+profundidade,.043-j*.007],[s*(1.12-corda),h+.294,.02+profundidade,.020]],11);
      mb.galho(casca,[[s*.124,h+.043,-.01,.030],[s*(.49-corda),h+.137,-.071+profundidade*.62,.028],[s*(.86-corda),h+.163,-.018+profundidade*.91,.022],[s*(1.086-corda),h+.277,.015+profundidade,.012]],8);
      for(let k=0;k<4;k++){
        const bx=s*(.47+k*.151-corda), by=h+.12+k*k*.008, bz=-.07+k*.014+profundidade*(.59+k*.125);
        const altura=.175+.066*Math.cos(j*2+k*.91);
        const t=artic(r,"broto:"+s+":"+j+":"+k,[bx,by,bz]),mt=bancadaMob(t);mt.galho(casca,[[bx,by,bz,.025],[bx+s*.033,by+altura*.57,bz+.039,.018],[bx+s*.044,by+altura,bz+.083,.010]],7);
        const base:V=[bx+s*.026,by+altura*.52,bz+.029];
        mt.folha(k%2?verde:novo,base,[bx+s*.119,by+altura*.82,bz+.09],[bx+s*.20,by+altura*1.23,bz+.107],.046,"#a6995f");
        mt.folha(k%2?novo:verde,base,[bx-s*.005,by+altura+.032,bz+.108],[bx-s*.035,by+altura+.114,bz+.168],.05,"#a6995f");
        if((k+j)%2===0){
          const mf=bancadaMob(artic(t,"fruta:"+s+":"+j+":"+k,[bx+s*.045,by+.044,bz+.022]));mf.galho(madeira,[[bx+s*.045,by+.044,bz+.022,.013],[bx+s*.065,by-.026,bz+.058,.009],[bx+s*.071,by-.077,bz+.065,.008]],6);
          const c=bx+s*.071,y=by-.126,z=bz+.062;
          const pera=new T.LatheGeometry([[0,0],[.047,.007],[.076,.040],[.074,.092],[.056,.130],[.032,.153],[.019,.177],[0,.181]].map(([r,h])=>new T.Vector2(r,h)),14);
          const p=mf.malha(pera,k%3===0?"#cfaf5a":"#a2a254",[c,y-.12,z]);p.rotation.z=-s*.14;
        }
      }
    }
    m.galho(casca,[[s*.15,.37,.027,.029],[s*.136,.69,.115,.036],[s*.16,.981,.064,.032],[s*.117,1.26,.007,.018]],8);
    m.ovo("#4a3440",[s*.108,1.026,.104],[.071,.060,.042]);
    m.olho(s*.109,1.030,.14,.035,"#e3c57f");
  }
  const boca=m.malha(new T.TorusGeometry(.075,.015,8,19,Math.PI),palha,[.011,.873,.132]);
  boca.rotation.z=Math.PI;boca.scale.y=.55;
  m.galho(casca,[[-.15,1.177,.02,.04],[-.056,1.16,.134,.036],[.06,1.18,.103,.030],[.142,1.199,.01,.017]],8);
  m.folha(novo,[.068,1.755,-.029],[.147,1.898,.006],[.231,1.969,.05],.060,"#b4a469");
  m.folha(verde,[.01,1.58,-.089],[-.126,1.747,-.005],[-.195,1.905,.03],.063,"#b4a469");
}
