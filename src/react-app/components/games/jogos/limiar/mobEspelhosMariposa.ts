import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";
const metal="#aeacbd", amarelo="#c4a675", grafite="#38384c";
export function mariposaDeAzougue(g0:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="espelhos:mariposa:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g0,"corpo",[0,.742,.064]),m=bancadaMob(c),h=artic(c,"cabeca",[0,.728,.208]),mh=bancadaMob(h);

  m.galho(grafite,[[0,.638,-.265,.036],[0,.694,-.124,.068],[0,.742,.064,.068],[0,.728,.208,.049]],10);
  mh.ovo(metal,[0,.741,.174],[.089,.069,.078],-.17);
  for(const s of [-1,1]){
    // Facetas irregulares seguem o mesmo contorno; as emendas parecem chumbo.
    const ma=bancadaMob(artic(c,"asa:"+s,[s*.049,.725,.063]));const contorno=[[.049,.725,.063],[.173,.842,.220],[.383,.911,.213],[.602,.922,.061],[.565,.856,-.113],[.425,.789,-.172],[.374,.741,-.327],[.170,.697,-.259]];
    const centro=new T.Vector3(s*.304,.866,-.026),ps:number[]=[],rgb:number[]=[],ix:number[]=[];
    const tint=["#566278","#abb5c3","#d5cbbd","#70758b","#ab97af","#61798d","#c9bcb8","#8896aa"];
    for(let i=0;i<contorno.length;i++){
      const [x,y0,z]=contorno[i], [x2,y02,z2]=contorno[(i+1)%contorno.length], y=y0-.38*(z-.062),y2=y02-.38*(z2-.062),c=new T.Color(tint[(i+(s<0?2:0))%tint.length]),j=i*3;
      ps.push(centro.x,centro.y,centro.z,s*x,y,z,s*x2,y2,z2);
      rgb.push(c.r,c.g,c.b,c.r,c.g,c.b,c.r,c.g,c.b);ix.push(j,j+1,j+2);
      ma.galho(grafite,[[s*x,y,z,.012],[centro.x,centro.y,centro.z,.011]],5);
      ma.galho(amarelo,[[s*x,y,z,.013],[s*x2,y2,z2,.013]],6);
    }
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(ps,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();
    const asa=ma.malha(g,"#e9e7e2");asa.material.metalness=.35;asa.material.roughness=.27;
    mh.olho(s*.052,.746,.235,.021,"#dabd9a");
    const mt=bancadaMob(artic(h,"antena:"+s,[s*.047,.778,.204]));mt.galho(amarelo,[[s*.047,.778,.204,.014],[s*.091,.893,.266,.010],[s*.154,.927,.326,.006]],7);
    mt.ovo(metal,[s*.158,.927,.332],[.014,.012,.020]);
    for(let i=0;i<3;i++){const z=.111-i*.10; bancadaMob(artic(c,"pata:"+s+":"+i,[s*.022,.701,z])).galho(grafite,[[s*.022,.701,z,.020],[s*.117,.650,z-.019,.013],[s*.154,.560,z+.037,.008],[s*.113,.511,z+.066,.004]],6);}
  }
}
